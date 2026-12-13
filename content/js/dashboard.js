/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 98.68827160493827, "KoPercent": 1.3117283950617284};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7358991373589914, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=909fb5c1-7e9b-42e9-bd10-a50d8698793d"], "isController": false}, {"data": [0.23684210526315788, 500, 1500, "see books"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=411381de-5215-4ad3-8a4a-86c717da49a1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/d7f2ee30-50f4-460a-b2e4-bc43a3bddade"], "isController": false}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/b8c67a48-2de0-4168-9884-7cfa77ab3bf1"], "isController": false}, {"data": [0.21428571428571427, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.21428571428571427, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7fd9903e-5c65-4485-9914-417f134bda30"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9411764705882353, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/ca8ff047-0ea3-4111-8d91-ca2b34daecb2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e420ecb4-ef4f-40a9-83cb-e7ca4d7b1a92"], "isController": false}, {"data": [0.6071428571428571, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e122ad04-5086-4ad6-99bd-90e0491d0498"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a3bbe10a-56ed-4c1b-bca4-de559759b86d"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7619047619047619, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/5f3eb9fd-9ce4-4bdf-a262-1594045a8086"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.35714285714285715, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8571428571428571, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.09523809523809523, 500, 1500, "login"], "isController": true}, {"data": [0.3333333333333333, 500, 1500, "https://demoqa.com/Account/v1/User/6a3ecee1-fc33-431f-a6cc-d31408162c05"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/4c676301-52a8-483a-ae3a-f0075bfde37b"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/4407557f-66f4-4cbe-96d8-3b99d15cd236"], "isController": false}, {"data": [0.7380952380952381, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.42857142857142855, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.2727272727272727, 500, 1500, "register"], "isController": true}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.8666666666666667, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/7fd9903e-5c65-4485-9914-417f134bda30"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=820cb8e1-4528-4021-81aa-ef47a69ca82c"], "isController": false}, {"data": [0.2727272727272727, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ca8ff047-0ea3-4111-8d91-ca2b34daecb2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/26b079df-6369-4f81-8079-074e9f3bfdcc"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [0.7777777777777778, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.3076923076923077, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/411381de-5215-4ad3-8a4a-86c717da49a1"], "isController": false}, {"data": [0.2857142857142857, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d7f2ee30-50f4-460a-b2e4-bc43a3bddade"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=5f3eb9fd-9ce4-4bdf-a262-1594045a8086"], "isController": false}, {"data": [0.1875, 500, 1500, "addBook"], "isController": true}, {"data": [0.9824561403508771, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.16666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/909fb5c1-7e9b-42e9-bd10-a50d8698793d"], "isController": false}, {"data": [0.8245614035087719, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [0.7857142857142857, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.7100591715976331, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.8529411764705882, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6a3ecee1-fc33-431f-a6cc-d31408162c05"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4c676301-52a8-483a-ae3a-f0075bfde37b"], "isController": false}, {"data": [0.9090909090909091, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b8c67a48-2de0-4168-9884-7cfa77ab3bf1"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/820cb8e1-4528-4021-81aa-ef47a69ca82c"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/e420ecb4-ef4f-40a9-83cb-e7ca4d7b1a92"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=26b079df-6369-4f81-8079-074e9f3bfdcc"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4407557f-66f4-4cbe-96d8-3b99d15cd236"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1296, 17, 1.3117283950617284, 485.3935185185187, 81, 10269, 175.5, 940.7999999999997, 1838.7999999999984, 5499.799999999996, 5.104834230749536, 729.0100204158904, 3.738734548373819], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["https://demoqa.com/BookStore/v1/Books?UserId=909fb5c1-7e9b-42e9-bd10-a50d8698793d", 1, 0, 0.0, 1526.0, 1526, 1526, 1526.0, 1526.0, 1526.0, 1526.0, 0.6553079947575361, 0.11839060452162516, 0.45180414482306686], "isController": false}, {"data": ["see books", 57, 0, 0.0, 1989.5614035087717, 992, 5732, 1504.0, 4403.8, 4907.6, 5732.0, 0.25738747200346795, 309.7231804088623, 1.2655721890014269], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=411381de-5215-4ad3-8a4a-86c717da49a1", 1, 0, 0.0, 908.0, 908, 908, 908.0, 908.0, 908.0, 908.0, 1.1013215859030838, 0.19896923182819382, 0.759309609030837], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d7f2ee30-50f4-460a-b2e4-bc43a3bddade", 3, 0, 0.0, 357.6666666666667, 236, 597, 240.0, 597.0, 597.0, 597.0, 0.015546780261807782, 0.02143249166951691, 0.009969777706953556], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b8c67a48-2de0-4168-9884-7cfa77ab3bf1", 3, 0, 0.0, 1600.6666666666667, 200, 3091, 1511.0, 3091.0, 3091.0, 3091.0, 0.039683589512950077, 0.02551272437762904, 0.02544813520198947], "isController": false}, {"data": ["deleteBook", 14, 1, 7.142857142857143, 1677.357142857143, 91, 4013, 1479.0, 3561.5, 4013.0, 4013.0, 0.09091676570100073, 0.017167388724372838, 0.06148423852338185], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, 7.142857142857143, 1677.357142857143, 91, 4013, 1479.0, 3561.5, 4013.0, 4013.0, 0.09024398104876398, 0.017040349937151516, 0.061029254761981504], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 125.1764705882353, 81, 259, 86.0, 257.4, 259.0, 259.0, 0.09563241151189217, 0.042487423634706686, 0.05359546224207376], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7fd9903e-5c65-4485-9914-417f134bda30", 1, 0, 0.0, 1613.0, 1613, 1613, 1613.0, 1613.0, 1613.0, 1613.0, 0.6199628022318661, 0.112004998450093, 0.42743529138251707], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 104.52941176470588, 82, 356, 87.0, 163.19999999999982, 356.0, 356.0, 0.09562864584212273, 0.07106777293540567, 0.04800109761997177], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 173.1764705882353, 82, 587, 88.0, 438.1999999999999, 587.0, 587.0, 0.09563294948892627, 3.330892114782041, 0.05534822875120244], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 181.8235294117647, 81, 763, 86.0, 731.8, 763.0, 763.0, 0.09563348747201314, 10.146411968671595, 0.05525514803501311], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ca8ff047-0ea3-4111-8d91-ca2b34daecb2", 3, 0, 0.0, 1087.0, 254, 1961, 1046.0, 1961.0, 1961.0, 1961.0, 0.024467824810374357, 0.024539507890873502, 0.01569062984259033], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e420ecb4-ef4f-40a9-83cb-e7ca4d7b1a92", 1, 0, 0.0, 1154.0, 1154, 1154, 1154.0, 1154.0, 1154.0, 1154.0, 0.8665511265164644, 0.15655464688041595, 0.5974463821490469], "isController": false}, {"data": ["goToProfile", 14, 1, 7.142857142857143, 1070.5714285714284, 89, 4158, 428.5, 3624.5, 4158.0, 4158.0, 0.08854874924891687, 0.19512102321242214, 0.05723920614465071], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/e122ad04-5086-4ad6-99bd-90e0491d0498", 1, 0, 0.0, 198.0, 198, 198, 198.0, 198.0, 198.0, 198.0, 5.050505050505051, 1.6128077651515151, 3.013533775252525], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 104.75, 83, 258, 85.5, 220.90000000000003, 258.0, 258.0, 0.07268036085799166, 0.05401343223919107, 0.036482134258796595], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 97.0, 81, 245, 85.5, 142.8000000000001, 245.0, 245.0, 0.0726816814907013, 0.019448028055129053, 0.04145127147516558], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 6, 0, 0.0, 623.5, 577, 743, 610.5, 743.0, 743.0, 743.0, 0.08617718028266115, 25.338952354791452, 0.04914792312995519], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 6, 0, 0.0, 619.6666666666666, 581, 748, 597.5, 748.0, 748.0, 748.0, 0.08615985525144318, 77.52678920811913, 0.049053901964444695], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 6, 0, 0.0, 226.0, 82, 260, 254.0, 260.0, 260.0, 260.0, 0.0865738402712647, 0.15319511579251135, 0.04793688225957723], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a3bbe10a-56ed-4c1b-bca4-de559759b86d", 1, 0, 0.0, 359.0, 359, 359, 359.0, 359.0, 359.0, 359.0, 2.785515320334262, 0.8895151462395543, 1.6620604108635098], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 10, 0, 0.0, 84.8, 82, 88, 85.0, 87.7, 88.0, 88.0, 0.08838294562681184, 0.0656830289277381, 0.04436409575408329], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 10, 0, 0.0, 118.10000000000001, 81, 260, 83.5, 259.3, 260.0, 260.0, 0.08824645469868249, 0.03686702472665661, 0.049586923860958886], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 10, 0, 0.0, 148.9, 82, 561, 84.0, 530.3000000000002, 561.0, 561.0, 0.08801267382503081, 7.9407458111468046, 0.05098546690723464], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 10, 0, 0.0, 148.8, 82, 573, 83.5, 540.3000000000002, 573.0, 573.0, 0.08800337932976626, 2.6089392457670373, 0.051066023435299916], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 6, 0, 0.0, 144.33333333333334, 82, 269, 87.5, 269.0, 269.0, 269.0, 0.08679174321216242, 0.06450050447700742, 0.04873559799511073], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 116.8125, 83, 251, 87.0, 248.9, 251.0, 251.0, 0.07268069101166978, 0.019589717499239125, 0.042728296864282436], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 21, 0, 0.0, 409.23809523809524, 81, 842, 364.0, 778.6, 835.6999999999999, 842.0, 0.09683577574678827, 41.50557691930813, 0.05296607116507272], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/5f3eb9fd-9ce4-4bdf-a262-1594045a8086", 3, 0, 0.0, 781.6666666666666, 194, 1124, 1027.0, 1124.0, 1124.0, 1124.0, 0.040713849494469705, 0.02644014640021714, 0.026108816244825948], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 98.06250000000001, 82, 250, 86.0, 153.4000000000001, 250.0, 250.0, 0.07267937041495379, 0.01958936155715551, 0.04279849644552454], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 21, 0, 0.0, 344.9047619047619, 82, 709, 367.0, 667.0, 706.0, 709.0, 0.09683711536067215, 13.572399001194324, 0.05306137138647692], "isController": false}, {"data": ["deleteBooks", 14, 1, 7.142857142857143, 1262.7142857142856, 90, 3427, 1155.0, 2778.0, 3427.0, 3427.0, 0.09121234233295111, 0.017223201080866255, 0.06242217429049828], "isController": true}, {"data": ["https://demoqa.com/books?book=9781491950296", 10, 0, 0.0, 253.8, 170, 656, 173.5, 624.3000000000002, 656.0, 656.0, 0.08793682618406937, 10.64295800521905, 0.19552203696864173], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 476.71428571428567, 171, 1039, 429.0, 855.0, 1021.0999999999997, 1039.0, 0.09302820083459586, 0.05714329914546953, 0.042062555650798715], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 21, 0, 0.0, 111.95238095238095, 82, 247, 86.0, 245.8, 246.9, 247.0, 0.09683265012519078, 0.07196254564967791, 0.04860545133237115], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 21, 0, 0.0, 149.23809523809524, 81, 263, 88.0, 256.8, 262.4, 263.0, 0.09683532921706331, 0.09516917074374144, 0.05135370602638532], "isController": false}, {"data": ["login", 21, 0, 0.0, 3579.380952380952, 1279, 11669, 2223.0, 10343.6, 11562.3, 11669.0, 0.09223552561073094, 31.652792677597308, 0.18286259130218993], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/6a3ecee1-fc33-431f-a6cc-d31408162c05", 3, 0, 0.0, 4780.333333333334, 192, 9991, 4158.0, 9991.0, 9991.0, 9991.0, 0.03595656447012009, 0.023116606389481507, 0.02305808333533092], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 429.93749999999994, 83, 2229, 89.5, 1954.6000000000004, 2229.0, 2229.0, 0.07304801994210944, 0.059137508332039776, 0.025966288338796717], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4c676301-52a8-483a-ae3a-f0075bfde37b", 3, 0, 0.0, 2281.333333333333, 186, 5441, 1217.0, 5441.0, 5441.0, 5441.0, 0.020798668885191347, 0.024583322500693287, 0.01333768805463117], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4407557f-66f4-4cbe-96d8-3b99d15cd236", 3, 0, 0.0, 602.6666666666666, 391, 856, 561.0, 856.0, 856.0, 856.0, 0.036112381731949826, 0.02935306548980427, 0.02315800521222043], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 21, 0, 0.0, 541.0, 171, 925, 614.0, 863.8, 918.8999999999999, 925.0, 0.09679426609204674, 55.22124133604895, 0.2058993728538176], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 338.35294117647067, 168, 878, 334.0, 825.1999999999999, 878.0, 878.0, 0.09558294350485787, 13.583699075726994, 0.21209112814580336], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 1, 14.285714285714286, 694.8571428571429, 89, 889, 830.0, 889.0, 889.0, 889.0, 0.10039728640477318, 102.95531626041623, 0.20330170370609413], "isController": false}, {"data": ["register", 22, 7, 31.818181818181817, 1091.0454545454547, 192, 5702, 710.5, 2400.5999999999995, 5233.249999999993, 5702.0, 0.09275264555841309, 0.029034608330873984, 0.04184738500779966], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 236.31249999999997, 173, 509, 178.5, 401.2000000000001, 509.0, 509.0, 0.07265098918862467, 0.11259484359604234, 0.163393777442776], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 364.9333333333333, 84, 2064, 90.0, 1555.2000000000003, 2064.0, 2064.0, 0.07474139477408168, 0.05802676645058099, 0.026568230173599345], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7fd9903e-5c65-4485-9914-417f134bda30", 3, 0, 0.0, 2122.333333333333, 219, 5464, 684.0, 5464.0, 5464.0, 5464.0, 0.018460061656605933, 0.02544868525902543, 0.011837995268070861], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 14, 0, 0.0, 261.0, 164, 430, 255.0, 387.5, 430.0, 430.0, 0.0865993665874901, 0.13421210427182306, 0.19476400512791966], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 11, 0, 0.0, 117.18181818181819, 83, 257, 87.0, 256.4, 257.0, 257.0, 0.05070690028718544, 0.037683546014207155, 0.025452487058216133], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 11, 0, 0.0, 99.36363636363636, 83, 247, 85.0, 215.0000000000001, 247.0, 247.0, 0.05070736778053851, 0.013568182394401905, 0.028919045687338368], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 11, 0, 0.0, 115.45454545454545, 83, 260, 84.0, 258.0, 260.0, 260.0, 0.05070736778053851, 0.01366722022209827, 0.029810386136605648], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 11, 0, 0.0, 99.0, 82, 243, 85.0, 212.2000000000001, 243.0, 243.0, 0.050707134032784464, 0.01366715721977394, 0.029859767404071324], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 90.0, 90, 90, 90.0, 90.0, 90.0, 90.0, 11.11111111111111, 3.2769097222222223, 6.868489583333334], "isController": false}, {"data": ["https://demoqa.com/books", 57, 0, 0.0, 818.8947368421052, 645, 1202, 709.0, 1146.2, 1188.4, 1202.0, 0.2564725574363543, 306.830342981426, 0.5064331163440512], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=820cb8e1-4528-4021-81aa-ef47a69ca82c", 1, 0, 0.0, 1160.0, 1160, 1160, 1160.0, 1160.0, 1160.0, 1160.0, 0.8620689655172413, 0.15574488146551727, 0.5943561422413793], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 7, 31.818181818181817, 1091.0454545454547, 192, 5702, 710.5, 2400.5999999999995, 5233.249999999993, 5702.0, 0.09150424662890036, 0.02864381868017602, 0.04128414252202341], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 9, 0, 0.0, 103.0, 83, 255, 84.0, 255.0, 255.0, 255.0, 0.0472200506828544, 0.012727279285613098, 0.027806338439219924], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ca8ff047-0ea3-4111-8d91-ca2b34daecb2", 1, 0, 0.0, 1134.0, 1134, 1134, 1134.0, 1134.0, 1134.0, 1134.0, 0.8818342151675485, 0.15931575176366844, 0.6079833553791888], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 9, 0, 0.0, 88.66666666666667, 83, 115, 86.0, 115.0, 115.0, 115.0, 0.04721980293602242, 0.01272721251009979, 0.02776007946043505], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/26b079df-6369-4f81-8079-074e9f3bfdcc", 3, 0, 0.0, 412.6666666666667, 306, 480, 452.0, 480.0, 480.0, 480.0, 0.06803801056857098, 0.03158274839543691, 0.043631146100288024], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 150.0, 83, 559, 85.0, 380.2000000000001, 559.0, 559.0, 0.07465323572008023, 4.49698746976544, 0.043460236576104], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 163.39999999999998, 82, 604, 84.0, 399.4000000000001, 604.0, 604.0, 0.07471272955486156, 1.4833298000438315, 0.04356783324367806], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 107.86666666666669, 82, 254, 85.0, 249.8, 254.0, 254.0, 0.07471161317315164, 0.055522985961687886, 0.03750172770605463], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 9, 0, 0.0, 87.66666666666667, 82, 105, 86.0, 105.0, 105.0, 105.0, 0.0472200506828544, 0.01263505262412315, 0.026930185155065397], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 108.86666666666666, 82, 266, 85.0, 263.0, 266.0, 266.0, 0.07471124105332888, 0.027471945928984477, 0.042190449537537415], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 9, 0, 0.0, 86.88888888888889, 85, 90, 87.0, 90.0, 90.0, 90.0, 0.047218564240856645, 0.03509114002665226, 0.023701505878711247], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 9, 0, 0.0, 535.0000000000001, 90, 2590, 96.0, 2590.0, 2590.0, 2590.0, 0.048628145970887944, 0.038275669582554385, 0.017285786263089076], "isController": false}, {"data": ["deleteAccount", 13, 0, 0.0, 2802.846153846154, 480, 9991, 1456.0, 8256.599999999999, 9991.0, 9991.0, 0.08865187771496376, 0.01601620837623857, 0.06034214723372045], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/411381de-5215-4ad3-8a4a-86c717da49a1", 3, 0, 0.0, 734.3333333333333, 281, 1456, 466.0, 1456.0, 1456.0, 1456.0, 0.019148773201930196, 0.02263320165892205, 0.012279649481706538], "isController": false}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 2595.8095238095234, 746, 10269, 1019.0, 8813.000000000002, 10153.199999999999, 10269.0, 0.09126109800138196, 0.04723474798899652, 0.04197654019399502], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 9, 0, 0.0, 192.66666666666663, 169, 344, 175.0, 344.0, 344.0, 344.0, 0.047197268851375804, 0.07314654850305996, 0.10614776383273289], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d7f2ee30-50f4-460a-b2e4-bc43a3bddade", 1, 0, 0.0, 1156.0, 1156, 1156, 1156.0, 1156.0, 1156.0, 1156.0, 0.8650519031141869, 0.1562837910899654, 0.5964127378892734], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=5f3eb9fd-9ce4-4bdf-a262-1594045a8086", 1, 0, 0.0, 411.0, 411, 411, 411.0, 411.0, 411.0, 411.0, 2.4330900243309004, 0.43957192822384433, 1.6775015206812653], "isController": false}, {"data": ["addBook", 56, 7, 12.5, 2971.428571428571, 438, 9660, 1478.0, 7885.200000000002, 8949.999999999998, 9660.0, 0.26012876373805033, 78.80323821117346, 0.9465141439208837], "isController": true}, {"data": ["https://demoqa.com/books-0", 57, 0, 0.0, 166.61403508771932, 82, 578, 89.0, 340.8, 382.59999999999917, 578.0, 0.25722950287013974, 0.19116372234782844, 0.12434433976632729], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/909fb5c1-7e9b-42e9-bd10-a50d8698793d", 3, 0, 0.0, 3097.333333333333, 1185, 5655, 2452.0, 5655.0, 5655.0, 5655.0, 0.023564712628329498, 0.023633749872357807, 0.015111485637307654], "isController": false}, {"data": ["https://demoqa.com/books-3", 57, 0, 0.0, 485.9824561403508, 402, 705, 434.0, 615.6000000000001, 662.9999999999998, 705.0, 0.25733750490972873, 75.66577085280295, 0.12942267092627957], "isController": false}, {"data": ["https://demoqa.com/books-1", 57, 0, 0.0, 137.12280701754392, 82, 347, 88.0, 261.6, 268.59999999999985, 347.0, 0.2577599305404819, 0.4561142520892121, 0.12535590371988278], "isController": false}, {"data": ["https://demoqa.com/books-2", 57, 0, 0.0, 644.8947368421053, 559, 889, 590.0, 802.0, 820.3999999999999, 889.0, 0.2570995561649767, 231.33863257005962, 0.12905192565312307], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 14, 0, 0.0, 564.9285714285713, 83, 2374, 216.0, 2231.0, 2374.0, 2374.0, 0.0847185830211857, 0.06329073829219439, 0.030114808808312105], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 169, 7, 4.1420118343195265, 837.3786982248523, 83, 7657, 184.0, 2625.0, 4065.0, 7203.400000000007, 0.6915402934749695, 1.5201410790790648, 0.3304413019371312], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 11, 0, 0.0, 439.3636363636364, 85, 1373, 97.0, 1355.4, 1373.0, 1373.0, 0.05144225373190168, 0.03983760469667777, 0.018286113631261924], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 501.7647058823529, 85, 2712, 92.0, 2236.7999999999997, 2712.0, 2712.0, 0.09881078316264255, 0.08018726641421481, 0.0351241455773456], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6a3ecee1-fc33-431f-a6cc-d31408162c05", 1, 0, 0.0, 2064.0, 2064, 2064, 2064.0, 2064.0, 2064.0, 2064.0, 0.4844961240310077, 0.08753103803294573, 0.3340373667635659], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4c676301-52a8-483a-ae3a-f0075bfde37b", 1, 0, 0.0, 2129.0, 2129, 2129, 2129.0, 2129.0, 2129.0, 2129.0, 0.46970408642555195, 0.08485864842649131, 0.3238389502113668], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 11, 0, 0.0, 234.45454545454547, 170, 514, 172.0, 512.8, 514.0, 514.0, 0.050687039784718314, 0.07855501185385544, 0.11399634045332645], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 297.6, 170, 687, 185.0, 586.8000000000001, 687.0, 687.0, 0.07462129691814044, 6.05947278499117, 0.16655220847946672], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b8c67a48-2de0-4168-9884-7cfa77ab3bf1", 1, 0, 0.0, 3427.0, 3427, 3427, 3427.0, 3427.0, 3427.0, 3427.0, 0.29180040852057193, 0.05271784724248614, 0.20118270353078493], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/820cb8e1-4528-4021-81aa-ef47a69ca82c", 3, 0, 0.0, 655.6666666666667, 213, 1389, 365.0, 1389.0, 1389.0, 1389.0, 0.03874917657999768, 0.02491198689632012, 0.024848918575063612], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 10, 0, 0.0, 702.0, 84, 2414, 91.0, 2380.4, 2414.0, 2414.0, 0.08332569514461174, 0.06908546404079627, 0.029619680695936207], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e420ecb4-ef4f-40a9-83cb-e7ca4d7b1a92", 3, 0, 0.0, 369.0, 293, 512, 302.0, 512.0, 512.0, 512.0, 0.018625326719272868, 0.02567651648962259, 0.011943975793283707], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 21, 0, 0.0, 489.9047619047619, 85, 3385, 92.0, 2101.400000000001, 3280.0999999999985, 3385.0, 0.09541117673784642, 0.07407410694002727, 0.03391569173103135], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=26b079df-6369-4f81-8079-074e9f3bfdcc", 1, 0, 0.0, 341.0, 341, 341, 341.0, 341.0, 341.0, 341.0, 2.932551319648094, 0.5298066348973607, 2.021856671554252], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4407557f-66f4-4cbe-96d8-3b99d15cd236", 1, 0, 0.0, 565.0, 565, 565, 565.0, 565.0, 565.0, 565.0, 1.7699115044247788, 0.3197594026548673, 1.2202710176991152], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 14, 0, 0.0, 85.21428571428571, 81, 89, 85.0, 88.5, 89.0, 89.0, 0.08664545915904392, 0.06439179142581292, 0.04349195899194197], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 14, 0, 0.0, 154.92857142857144, 82, 256, 86.5, 254.0, 256.0, 256.0, 0.0866486767509222, 0.02318529045874285, 0.04941682345951031], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 14, 0, 0.0, 120.28571428571429, 81, 260, 85.0, 258.0, 260.0, 260.0, 0.086648140469014, 0.02335438161078893, 0.050939629455416434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 14, 0, 0.0, 149.00000000000003, 81, 340, 85.5, 295.5, 340.0, 340.0, 0.08664706792511218, 0.023354092526690393, 0.05102361519418227], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 7, 41.1764705882353, 0.5401234567901234], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 1, 5.882352941176471, 0.07716049382716049], "isController": false}, {"data": ["401/Unauthorized", 9, 52.94117647058823, 0.6944444444444444], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1296, 17, "401/Unauthorized", 9, "406/Not Acceptable", 7, "Test failed: code expected to contain /200/", 1, "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 14, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 7, 1, "Test failed: code expected to contain /200/", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 7, "406/Not Acceptable", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 169, 7, "401/Unauthorized", 7, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
