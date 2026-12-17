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

    var data = {"OkPercent": 99.13995308835027, "KoPercent": 0.8600469116497264};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.800471063257066, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.12264150943396226, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/341a188d-70d2-43b1-99c3-b10bcdd76d29"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8670ba2e-f114-44e0-ac47-3d225973c5bd"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=3b12bb3c-c3ca-43f1-861d-62b317fae8da"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/94b735d9-7d6a-47fb-8cb1-8ff5d1089037"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d822b34f-71aa-46f8-8786-85b9097a9d77"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/7b0672ec-dbfc-45fe-a38a-896d3722015c"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/85758c29-be70-4a21-919c-33d0158f570f"], "isController": false}, {"data": [0.9545454545454546, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/30ba05a2-c00a-4f9b-9dab-a657d3a9585c"], "isController": false}, {"data": [0.8181818181818182, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/f10e4a20-9313-4db2-916a-7b487e0774f2"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=a5709501-79f4-4155-89b6-601241d002ee"], "isController": false}, {"data": [0.11904761904761904, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/50529183-b48a-4059-a0ac-787bf8fdfb5c"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f966684b-5df0-473a-b53d-8e49ba084785"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/9ae4e651-8c13-4dc5-a5bb-b4f110aff87d"], "isController": false}, {"data": [0.6428571428571429, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1910aae8-eabf-4275-bda4-2aff5961afb8"], "isController": false}, {"data": [0.8888888888888888, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/8abbc2f8-5fb3-499c-9f61-b9fb26173b98"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=495e1955-fcf9-4b80-8133-50ab16bc3005"], "isController": false}, {"data": [0.3409090909090909, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7b0672ec-dbfc-45fe-a38a-896d3722015c"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.4716981132075472, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.3409090909090909, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/3b12bb3c-c3ca-43f1-861d-62b317fae8da"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/d822b34f-71aa-46f8-8786-85b9097a9d77"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.42857142857142855, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=85758c29-be70-4a21-919c-33d0158f570f"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=8670ba2e-f114-44e0-ac47-3d225973c5bd"], "isController": false}, {"data": [0.36065573770491804, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [0.9628571428571429, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=30ba05a2-c00a-4f9b-9dab-a657d3a9585c"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=50529183-b48a-4059-a0ac-787bf8fdfb5c"], "isController": false}, {"data": [0.9642857142857143, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/a5709501-79f4-4155-89b6-601241d002ee"], "isController": false}, {"data": [0.9722222222222222, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/1910aae8-eabf-4275-bda4-2aff5961afb8"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/495e1955-fcf9-4b80-8133-50ab16bc3005"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=f10e4a20-9313-4db2-916a-7b487e0774f2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/f966684b-5df0-473a-b53d-8e49ba084785"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1279, 11, 0.8600469116497264, 347.75762314308037, 102, 4131, 120.0, 895.0, 1060.0, 1480.8000000000018, 5.107827476038339, 710.427000393121, 3.7308743510383384], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 53, 0, 0.0, 1629.924528301887, 1259, 2143, 1589.0, 1932.0, 1985.2999999999997, 2143.0, 0.2383961784642788, 286.8703989959248, 1.1721921470387147], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/341a188d-70d2-43b1-99c3-b10bcdd76d29", 2, 0, 0.0, 221.0, 215, 227, 221.0, 227.0, 227.0, 227.0, 0.05985694190883788, 0.03679682122227876, 0.0372059995361087], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8670ba2e-f114-44e0-ac47-3d225973c5bd", 3, 0, 0.0, 315.6666666666667, 218, 427, 302.0, 427.0, 427.0, 427.0, 0.024984592834418777, 0.02505778988373836, 0.016022020795509438], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=3b12bb3c-c3ca-43f1-861d-62b317fae8da", 1, 0, 0.0, 539.0, 539, 539, 539.0, 539.0, 539.0, 539.0, 1.8552875695732838, 0.3351837894248608, 1.2791338126159555], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/94b735d9-7d6a-47fb-8cb1-8ff5d1089037", 1, 0, 0.0, 422.0, 422, 422, 422.0, 422.0, 422.0, 422.0, 2.3696682464454977, 0.7567202310426541, 1.4139329087677726], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d822b34f-71aa-46f8-8786-85b9097a9d77", 1, 0, 0.0, 502.0, 502, 502, 502.0, 502.0, 502.0, 502.0, 1.9920318725099602, 0.3598885707171315, 1.3734125996015936], "isController": false}, {"data": ["deleteBook", 12, 0, 0.0, 586.8333333333334, 434, 993, 554.5, 899.1000000000004, 993.0, 993.0, 0.08375209380234507, 0.01513099350921273, 0.05692525125628141], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 12, 0, 0.0, 586.8333333333334, 434, 993, 554.5, 899.1000000000004, 993.0, 993.0, 0.08209899770806964, 0.014832338453118052, 0.05580166250470359], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 18, 0, 0.0, 172.94444444444443, 102, 338, 113.0, 337.1, 338.0, 338.0, 0.10931616664642294, 0.038372157020527146, 0.06183432907202721], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 18, 0, 0.0, 149.83333333333331, 103, 337, 114.0, 337.0, 337.0, 337.0, 0.10931550276021644, 0.08123935312551242, 0.05487125822143677], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 18, 0, 0.0, 183.7777777777778, 106, 752, 112.5, 379.4000000000006, 752.0, 752.0, 0.10932081407566215, 1.8136033620705363, 0.0638535093499663], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 18, 0, 0.0, 204.77777777777783, 105, 1007, 113.0, 505.7000000000008, 1007.0, 1007.0, 0.10931749444302737, 5.492498324177993, 0.06374481501050663], "isController": false}, {"data": ["goToProfile", 14, 0, 0.0, 296.0, 204, 1119, 218.5, 713.0, 1119.0, 1119.0, 0.08426628144938005, 0.1891582870621163, 0.05447683429637656], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 126.06250000000001, 104, 326, 113.5, 179.00000000000014, 326.0, 326.0, 0.09548419438194872, 0.07096042180142868, 0.0479285897581266], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 139.06250000000003, 104, 339, 113.0, 332.0, 339.0, 339.0, 0.09547963598388781, 0.034511133074742656, 0.053952055049977625], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7b0672ec-dbfc-45fe-a38a-896d3722015c", 3, 0, 0.0, 1099.3333333333335, 240, 2767, 291.0, 2767.0, 2767.0, 2767.0, 0.0268314715273368, 0.026910079354077042, 0.01720637985314241], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 691.0, 561, 786, 668.0, 786.0, 786.0, 786.0, 0.08447515585666256, 24.838500661018095, 0.04817723732450287], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 881.0, 764, 1010, 902.0, 1010.0, 1010.0, 1010.0, 0.08429002511842748, 75.84431276762082, 0.04798934047269846], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 203.4, 111, 342, 113.0, 342.0, 342.0, 342.0, 0.08525730655117143, 0.15086546823312758, 0.04720790313917403], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 11, 0, 0.0, 204.0909090909091, 110, 447, 114.0, 425.4000000000001, 447.0, 447.0, 0.05973715651135006, 0.04439450791517324, 0.029985252389486263], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 11, 0, 0.0, 132.45454545454544, 109, 335, 113.0, 291.00000000000017, 335.0, 335.0, 0.05973715651135006, 0.024140938959487348, 0.033612757277071796], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 11, 0, 0.0, 234.8181818181818, 109, 1015, 113.0, 880.6000000000005, 1015.0, 1015.0, 0.05944660613921314, 4.877307989150995, 0.03448367582684825], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/85758c29-be70-4a21-919c-33d0158f570f", 3, 0, 0.0, 661.6666666666666, 204, 1344, 437.0, 1344.0, 1344.0, 1344.0, 0.018515432613083006, 0.025525018592580252, 0.011873503335863777], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 11, 0, 0.0, 253.6363636363636, 111, 770, 114.0, 684.2000000000003, 770.0, 770.0, 0.05952542006006656, 1.6057172305798317, 0.034587524351308206], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 114.0, 112, 116, 114.0, 116.0, 116.0, 116.0, 0.0852558528142957, 0.06335908592937406, 0.04787315953927737], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 14, 0, 0.0, 699.5714285714287, 103, 1131, 770.0, 1126.5, 1131.0, 1131.0, 0.07996938315045098, 51.40372373505572, 0.042104415737974604], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 192.37500000000003, 108, 928, 113.0, 529.7000000000004, 928.0, 928.0, 0.09548077554259934, 5.393737216392259, 0.055619416612461434], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 14, 0, 0.0, 546.2142857142858, 102, 825, 688.0, 808.5, 825.0, 825.0, 0.07997121036426887, 16.802009312361836, 0.04218347466340689], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 196.25, 102, 547, 114.0, 415.40000000000015, 547.0, 547.0, 0.09547963598388781, 1.7787627741309862, 0.05571199462927048], "isController": false}, {"data": ["deleteBooks", 12, 0, 0.0, 591.5, 211, 1533, 505.5, 1338.3000000000006, 1533.0, 1533.0, 0.08206025958395448, 0.014825339866241776, 0.05657670240846861], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/30ba05a2-c00a-4f9b-9dab-a657d3a9585c", 3, 0, 0.0, 341.3333333333333, 214, 451, 359.0, 451.0, 451.0, 451.0, 0.05748558070017437, 0.035760073150401445, 0.036864125644317555], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 11, 0, 0.0, 481.45454545454544, 223, 1462, 230.0, 1306.2000000000005, 1462.0, 1462.0, 0.05940968377845589, 6.545033637357889, 0.1322319053630742], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f10e4a20-9313-4db2-916a-7b487e0774f2", 3, 0, 0.0, 561.6666666666667, 204, 1256, 225.0, 1256.0, 1256.0, 1256.0, 0.06282327811865224, 0.02842589732582246, 0.040287063116453414], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 21, 0, 0.0, 372.14285714285717, 167, 638, 340.0, 597.8000000000001, 634.9, 638.0, 0.09282875746497925, 0.05702078949753119, 0.04197237764285682], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 14, 0, 0.0, 112.42857142857142, 104, 116, 113.0, 115.5, 116.0, 116.0, 0.07996938315045098, 0.05943037165770819, 0.04014088177669121], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 14, 0, 0.0, 256.3571428571429, 108, 345, 332.5, 343.5, 345.0, 345.0, 0.07997121036426887, 0.10719355317799878, 0.04081120082484591], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=a5709501-79f4-4155-89b6-601241d002ee", 1, 0, 0.0, 448.0, 448, 448, 448.0, 448.0, 448.0, 448.0, 2.232142857142857, 0.4032679966517857, 1.5389578683035714], "isController": false}, {"data": ["login", 21, 0, 0.0, 2008.5714285714287, 1216, 3962, 1782.0, 3099.8000000000006, 3890.099999999999, 3962.0, 0.09472943469082118, 27.11344170502833, 0.18032688844255787], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 115.0625, 107, 118, 115.5, 118.0, 118.0, 118.0, 0.09340992947550325, 0.07562190579608612, 0.03320431086824529], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/50529183-b48a-4059-a0ac-787bf8fdfb5c", 3, 0, 0.0, 573.6666666666666, 219, 1070, 432.0, 1070.0, 1070.0, 1070.0, 0.018326878199567485, 0.025265081111708432, 0.011752587907925764], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f966684b-5df0-473a-b53d-8e49ba084785", 1, 0, 0.0, 884.0, 884, 884, 884.0, 884.0, 884.0, 884.0, 1.1312217194570138, 0.20437111142533937, 0.7799243495475113], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/9ae4e651-8c13-4dc5-a5bb-b4f110aff87d", 2, 0, 0.0, 238.0, 202, 274, 238.0, 274.0, 274.0, 274.0, 0.07925186241876685, 0.04655272973133619, 0.04926153362260263], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 14, 0, 0.0, 819.2857142857143, 225, 1247, 891.5, 1243.0, 1247.0, 1247.0, 0.07991734263418979, 68.32747718787996, 0.16513054711983605], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1910aae8-eabf-4275-bda4-2aff5961afb8", 1, 0, 0.0, 446.0, 446, 446, 446.0, 446.0, 446.0, 446.0, 2.242152466367713, 0.40507637331838564, 1.5458590246636772], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 18, 0, 0.0, 419.2222222222222, 217, 1343, 341.5, 740.900000000001, 1343.0, 1343.0, 0.10923920959363015, 7.420342379578943, 0.24412877178715345], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 5, 0, 0.0, 999.6, 898, 1126, 1015.0, 1126.0, 1126.0, 1126.0, 0.08412976174451474, 100.64844328392111, 0.1897027537774263], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/8abbc2f8-5fb3-499c-9f61-b9fb26173b98", 1, 0, 0.0, 206.0, 206, 206, 206.0, 206.0, 206.0, 206.0, 4.854368932038835, 1.5501744538834952, 2.896503337378641], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=495e1955-fcf9-4b80-8133-50ab16bc3005", 1, 0, 0.0, 450.0, 450, 450, 450.0, 450.0, 450.0, 450.0, 2.2222222222222223, 0.4014756944444444, 1.5321180555555556], "isController": false}, {"data": ["register", 22, 6, 27.272727272727273, 847.0454545454545, 208, 2453, 812.0, 1502.5999999999997, 2327.449999999998, 2453.0, 0.08811525475321721, 0.027723762681587515, 0.03975512470311167], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 18, 0, 0.0, 129.3333333333333, 112, 343, 116.0, 153.1000000000003, 343.0, 343.0, 0.09455668673369685, 0.07341070893875878, 0.0336119472373688], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 361.68749999999994, 220, 1042, 230.0, 776.0000000000002, 1042.0, 1042.0, 0.09541927827243396, 7.273303037091262, 0.21307432341767998], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7b0672ec-dbfc-45fe-a38a-896d3722015c", 1, 0, 0.0, 1533.0, 1533, 1533, 1533.0, 1533.0, 1533.0, 1533.0, 0.6523157208088715, 0.11785000815394651, 0.449741112198304], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 15, 0, 0.0, 394.7333333333333, 224, 1313, 230.0, 841.4000000000003, 1313.0, 1313.0, 0.09414363808675022, 7.644745353226931, 0.21012541305521212], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 14, 0, 0.0, 111.0, 103, 116, 112.0, 115.0, 116.0, 116.0, 0.09617630490636549, 0.07147477347045327, 0.048275996798702994], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 14, 0, 0.0, 127.35714285714286, 107, 334, 112.0, 224.5, 334.0, 334.0, 0.09617894780231104, 0.03605368760390761, 0.05427508982426732], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 14, 0, 0.0, 190.21428571428572, 109, 1003, 111.0, 666.5, 1003.0, 1003.0, 0.09559054472954705, 6.1676771775014, 0.055610012768165615], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 14, 0, 0.0, 173.78571428571428, 102, 767, 112.5, 552.5, 767.0, 767.0, 0.09574482635991848, 2.0348313480529603, 0.05579326725800495], "isController": false}, {"data": ["https://demoqa.com/books", 53, 0, 0.0, 1072.6226415094338, 823, 1677, 913.0, 1461.0, 1533.6, 1677.0, 0.24940120183145184, 298.37054327699065, 0.49246995127265203], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 6, 27.272727272727273, 847.0454545454545, 208, 2453, 812.0, 1502.5999999999997, 2327.449999999998, 2453.0, 0.09018685075715961, 0.028375550344759734, 0.04068977055645287], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 8, 0, 0.0, 112.75, 106, 122, 112.5, 122.0, 122.0, 122.0, 0.03973773097556129, 0.010710560302006756, 0.023400245877210412], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/3b12bb3c-c3ca-43f1-861d-62b317fae8da", 3, 0, 0.0, 292.0, 221, 431, 224.0, 431.0, 431.0, 431.0, 0.06532816514960149, 0.04199971555028091, 0.041893387156482734], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 8, 0, 0.0, 170.00000000000003, 111, 344, 112.5, 344.0, 344.0, 344.0, 0.039737928362449645, 0.010710613503941506, 0.02336155554120575], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d822b34f-71aa-46f8-8786-85b9097a9d77", 3, 0, 0.0, 316.3333333333333, 216, 426, 307.0, 426.0, 426.0, 426.0, 0.02662926734009125, 0.026880650397663724, 0.01707671115233716], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 18, 0, 0.0, 197.72222222222226, 107, 1008, 112.5, 406.800000000001, 1008.0, 1008.0, 0.08933534503295482, 4.488524324339415, 0.05209289759191615], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 18, 0, 0.0, 148.0555555555556, 102, 552, 112.5, 353.1000000000003, 552.0, 552.0, 0.0893340149187805, 1.4820276557017433, 0.05217936222957849], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 8, 0, 0.0, 140.0, 108, 339, 112.5, 339.0, 339.0, 339.0, 0.03973773097556129, 0.010632947546195112, 0.022662924696999803], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 18, 0, 0.0, 124.22222222222224, 104, 334, 113.0, 137.8000000000003, 334.0, 334.0, 0.08943077312903369, 0.06646173667108853, 0.04489005604328449], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 8, 0, 0.0, 141.875, 110, 341, 114.0, 341.0, 341.0, 341.0, 0.03973753359063387, 0.029531506896945673, 0.01994637916561114], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 18, 0, 0.0, 149.27777777777777, 103, 346, 112.5, 342.4, 346.0, 346.0, 0.089370385633214, 0.03137078966183239, 0.05055206383528045], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 8, 0, 0.0, 118.375, 114, 131, 117.0, 131.0, 131.0, 131.0, 0.03822063818910616, 0.03008382263712848, 0.01358624248128383], "isController": false}, {"data": ["deleteAccount", 12, 0, 0.0, 1170.5833333333333, 425, 4131, 444.0, 3721.8000000000015, 4131.0, 4131.0, 0.08357011532675916, 0.015098116538525821, 0.0568831742019054], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 21, 0, 0.0, 1075.4285714285716, 770, 2390, 944.0, 1539.6, 2305.4999999999986, 2390.0, 0.0944588631650916, 0.04888984128661968, 0.04344738725659975], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 8, 0, 0.0, 313.5, 223, 684, 229.0, 684.0, 684.0, 684.0, 0.0397152417168899, 0.061550867778031516, 0.08932050944726312], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=85758c29-be70-4a21-919c-33d0158f570f", 1, 0, 0.0, 550.0, 550, 550, 550.0, 550.0, 550.0, 550.0, 1.8181818181818181, 0.3284801136363636, 1.2535511363636362], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=8670ba2e-f114-44e0-ac47-3d225973c5bd", 1, 0, 0.0, 509.0, 509, 509, 509.0, 509.0, 509.0, 509.0, 1.9646365422396854, 0.35493921905697445, 1.3545248035363457], "isController": false}, {"data": ["addBook", 61, 5, 8.19672131147541, 1074.7213114754097, 575, 2832, 936.0, 1717.0, 1971.3999999999999, 2832.0, 0.2898881316947526, 92.08512489990544, 1.0542276812870084], "isController": true}, {"data": ["https://demoqa.com/books-0", 53, 0, 0.0, 203.32075471698118, 111, 475, 115.0, 447.2, 463.9, 475.0, 0.25045246837446894, 0.18612727386032313, 0.12106833188023647], "isController": false}, {"data": ["https://demoqa.com/books-3", 53, 0, 0.0, 659.1132075471696, 527, 982, 567.0, 893.8, 908.4, 982.0, 0.24997523830186635, 73.50102001983295, 0.12571996848189568], "isController": false}, {"data": ["https://demoqa.com/books-1", 53, 0, 0.0, 161.67924528301887, 103, 343, 114.0, 334.0, 341.0, 343.0, 0.2506348628365246, 0.4435062221286939, 0.12189078290291919], "isController": false}, {"data": ["https://demoqa.com/books-2", 53, 0, 0.0, 862.679245283019, 709, 1233, 783.0, 1014.2, 1076.3999999999999, 1233.0, 0.25011916054346645, 225.05766031959803, 0.1255480942571697], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 15, 0, 0.0, 129.93333333333334, 105, 342, 116.0, 207.60000000000008, 342.0, 342.0, 0.0973735118081612, 0.07274485989574543, 0.0346132405255573], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 5, 2.857142857142857, 178.92571428571435, 103, 1258, 117.0, 308.20000000000005, 337.3999999999999, 1132.6000000000015, 0.7465838456320578, 1.5533485152047133, 0.3624764559451538], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 14, 0, 0.0, 138.57142857142856, 114, 342, 116.5, 271.0, 342.0, 342.0, 0.09869928443018788, 0.0764341138214248, 0.035084511262293346], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=30ba05a2-c00a-4f9b-9dab-a657d3a9585c", 1, 0, 0.0, 526.0, 526, 526, 526.0, 526.0, 526.0, 526.0, 1.9011406844106464, 0.34346779942965777, 1.3107473859315588], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 18, 0, 0.0, 116.94444444444444, 114, 126, 116.0, 125.1, 126.0, 126.0, 0.10553161551314748, 0.08564137938615778, 0.03751319145193915], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=50529183-b48a-4059-a0ac-787bf8fdfb5c", 1, 0, 0.0, 500.0, 500, 500, 500.0, 500.0, 500.0, 500.0, 2.0, 0.361328125, 1.37890625], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 14, 0, 0.0, 335.5714285714286, 222, 1111, 227.0, 780.0, 1111.0, 1111.0, 0.09551750017056697, 8.299755183103636, 0.21307545029678654], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a5709501-79f4-4155-89b6-601241d002ee", 3, 0, 0.0, 519.6666666666666, 207, 927, 425.0, 927.0, 927.0, 927.0, 0.034266916434413125, 0.02856691829053776, 0.021974552531182894], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 18, 0, 0.0, 337.55555555555554, 222, 1343, 228.0, 550.1000000000013, 1343.0, 1343.0, 0.08928394277891312, 6.064831729219162, 0.19953256135790956], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1910aae8-eabf-4275-bda4-2aff5961afb8", 3, 0, 0.0, 795.0, 232, 1119, 1034.0, 1119.0, 1119.0, 1119.0, 0.023390900939534522, 0.023459428969630814, 0.015000024365521813], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 11, 0, 0.0, 116.27272727272728, 112, 129, 116.0, 126.4, 129.0, 129.0, 0.06130216953950925, 0.050825724549847025, 0.02179100557849743], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 14, 0, 0.0, 149.42857142857142, 111, 343, 116.5, 342.5, 343.0, 343.0, 0.07936912881042683, 0.0616195873088763, 0.028213245006831415], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/495e1955-fcf9-4b80-8133-50ab16bc3005", 3, 0, 0.0, 1572.0, 234, 4131, 351.0, 4131.0, 4131.0, 4131.0, 0.020127068894956825, 0.023789514048694088, 0.012907007071310206], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=f10e4a20-9313-4db2-916a-7b487e0774f2", 1, 0, 0.0, 211.0, 211, 211, 211.0, 211.0, 211.0, 211.0, 4.739336492890995, 0.8562277843601896, 3.267550355450237], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f966684b-5df0-473a-b53d-8e49ba084785", 3, 0, 0.0, 761.0, 214, 1830, 239.0, 1830.0, 1830.0, 1830.0, 0.01962156540848829, 0.02704991194822523, 0.012582839796458961], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 15, 0, 0.0, 128.00000000000003, 111, 333, 114.0, 202.20000000000007, 333.0, 333.0, 0.09421163702140489, 0.07001470290360265, 0.04728982561425987], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 15, 0, 0.0, 170.2666666666667, 103, 336, 112.0, 336.0, 336.0, 336.0, 0.0942122287472914, 0.034642621612285276, 0.05320292136419307], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 15, 0, 0.0, 229.33333333333337, 104, 980, 113.0, 601.4000000000002, 980.0, 980.0, 0.09421163702140489, 5.675153221488418, 0.054846384000351724], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 15, 0, 0.0, 219.39999999999998, 108, 543, 113.0, 466.20000000000005, 543.0, 543.0, 0.09421341222136383, 1.870491986364179, 0.054939422738721086], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 54.54545454545455, 0.4691164972634871], "isController": false}, {"data": ["401/Unauthorized", 5, 45.45454545454545, 0.39093041438623927], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1279, 11, "406/Not Acceptable", 6, "401/Unauthorized", 5, "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 22, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 175, 5, "401/Unauthorized", 5, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
