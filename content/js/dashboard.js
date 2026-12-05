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

    var data = {"OkPercent": 97.81181619256017, "KoPercent": 2.1881838074398248};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.8027465667915106, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.2711864406779661, 500, 1500, "see books"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b7f0d5a4-9109-4d1e-a401-1fb443a581f3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=73a8cd56-b087-48d9-ac8f-ecdf2fe80c77"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=d4bcc3f3-b0ca-4458-9105-4765e9e85190"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/00b985e0-1133-427a-a25c-cff0e6f2dedb"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/1fa36c4b-5d19-40e4-98ec-f2384efaa0d0"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "goToProfile"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [0.7, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/44af18a4-64af-4876-9af9-4ae46133cfef"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/a8b2218e-4a03-45f1-86c5-bdfac850bcf4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.7352941176470589, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.96875, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.7647058823529411, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.625, 500, 1500, "deleteBooks"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/01e9e189-bde4-4655-8910-0f20a40b1769"], "isController": false}, {"data": [0.9117647058823529, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/e6ba277d-1e76-45d4-a041-53f44f722e78"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/cd886841-af66-4de6-9a0d-456831becdd3"], "isController": false}, {"data": [0.7954545454545454, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.06818181818181818, 500, 1500, "login"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1ae037f3-8337-4631-91a2-6a52fba99cd1"], "isController": false}, {"data": [0.7058823529411765, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/73a8cd56-b087-48d9-ac8f-ecdf2fe80c77"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/57e34286-b1a6-4003-96d4-ba31fe77f81c"], "isController": false}, {"data": [0.19230769230769232, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=bd071b14-5d33-46e5-8080-2c41e1ecaa70"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "register"], "isController": true}, {"data": [0.90625, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=b7f0d5a4-9109-4d1e-a401-1fb443a581f3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/f7aae671-5be1-446b-a20e-d53f4df67cfe"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [0.9375, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=71a03884-fe08-4b7d-b47e-567b86a7f9e3"], "isController": false}, {"data": [0.4915254237288136, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1ae037f3-8337-4631-91a2-6a52fba99cd1"], "isController": false}, {"data": [0.3695652173913043, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=44af18a4-64af-4876-9af9-4ae46133cfef"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/d4bcc3f3-b0ca-4458-9105-4765e9e85190"], "isController": false}, {"data": [0.9666666666666667, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=1fa36c4b-5d19-40e4-98ec-f2384efaa0d0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.625, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.4318181818181818, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/1c009d94-a1a4-44c8-8b8c-4008d4f79909"], "isController": false}, {"data": [0.9285714285714286, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [0.3770491803278688, 500, 1500, "addBook"], "isController": true}, {"data": [0.9915254237288136, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [0.788135593220339, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=01e9e189-bde4-4655-8910-0f20a40b1769"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=e6ba277d-1e76-45d4-a041-53f44f722e78"], "isController": false}, {"data": [0.9475138121546961, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=57e34286-b1a6-4003-96d4-ba31fe77f81c"], "isController": false}, {"data": [0.8125, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [0.9333333333333333, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/b3bc1219-6d4b-4d90-af0f-0d69b736e080"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/71a03884-fe08-4b7d-b47e-567b86a7f9e3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=cd886841-af66-4de6-9a0d-456831becdd3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [0.95, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/bd071b14-5d33-46e5-8080-2c41e1ecaa70"], "isController": false}, {"data": [0.975, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1371, 30, 2.1881838074398248, 311.4522246535377, 91, 2912, 106.0, 786.8, 954.1999999999996, 1469.1199999999992, 5.427725343637169, 751.847640537903, 3.966105975743491], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 59, 0, 0.0, 1424.169491525424, 1125, 1932, 1426.0, 1649.0, 1828.0, 1932.0, 0.2655887066280137, 319.5929144435804, 1.305897595578173], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/b7f0d5a4-9109-4d1e-a401-1fb443a581f3", 3, 0, 0.0, 389.3333333333333, 320, 425, 423.0, 425.0, 425.0, 425.0, 0.04783315794508753, 0.030316132330431452, 0.0306742581874422], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=73a8cd56-b087-48d9-ac8f-ecdf2fe80c77", 1, 0, 0.0, 187.0, 187, 187, 187.0, 187.0, 187.0, 187.0, 5.347593582887701, 0.9661179812834224, 3.6869151069518717], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=d4bcc3f3-b0ca-4458-9105-4765e9e85190", 1, 0, 0.0, 419.0, 419, 419, 419.0, 419.0, 419.0, 419.0, 2.3866348448687353, 0.431179146778043, 1.6454728520286397], "isController": false}, {"data": ["deleteBook", 17, 4, 23.529411764705884, 638.2352941176471, 99, 2006, 476.0, 1649.9999999999998, 2006.0, 2006.0, 0.09487771936286821, 0.019691704966569558, 0.06341895349875543], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 4, 23.529411764705884, 638.2352941176471, 99, 2006, 476.0, 1649.9999999999998, 2006.0, 2006.0, 0.09574336273217765, 0.01987136773617635, 0.06399757403214724], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 20, 0, 0.0, 137.04999999999998, 93, 301, 99.0, 298.0, 300.85, 301.0, 0.12959663048760733, 0.04440962659970841, 0.07336637372428317], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 20, 0, 0.0, 99.15, 94, 105, 99.5, 104.0, 104.95, 105.0, 0.12959914982957713, 0.09631343068389471, 0.06505269825429945], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 20, 0, 0.0, 152.79999999999998, 92, 642, 97.5, 288.8, 624.3499999999997, 642.0, 0.12960250910457627, 1.9385573742207647, 0.07576177924804624], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/00b985e0-1133-427a-a25c-cff0e6f2dedb", 2, 0, 0.0, 246.0, 213, 279, 246.0, 279.0, 279.0, 279.0, 0.03448811022400027, 0.030480214602265868, 0.021437189607007984], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 20, 0, 0.0, 165.70000000000002, 93, 865, 97.0, 303.8, 836.9499999999996, 865.0, 0.1296033489505369, 5.864051605218479, 0.07563570442660238], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1fa36c4b-5d19-40e4-98ec-f2384efaa0d0", 3, 0, 0.0, 315.6666666666667, 189, 561, 197.0, 561.0, 561.0, 561.0, 0.016275953363968296, 0.022437715656382074, 0.010437378947596856], "isController": false}, {"data": ["goToProfile", 17, 4, 23.529411764705884, 266.35294117647067, 97, 1579, 202.0, 571.799999999999, 1579.0, 1579.0, 0.09498533314708758, 0.18024732853750525, 0.06138470805978489], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 134.8125, 92, 306, 99.0, 296.2, 306.0, 306.0, 0.12868977720582322, 0.09563761763049948, 0.06459623582401673], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 5, 0, 0.0, 613.4, 488, 771, 651.0, 771.0, 771.0, 771.0, 0.02425583110179687, 7.132019713320332, 0.013833403675243529], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 120.49999999999999, 92, 298, 96.0, 292.4, 298.0, 298.0, 0.12849238281093148, 0.046443596863179705, 0.07260635254294456], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 5, 0, 0.0, 880.6, 836, 970, 867.0, 970.0, 970.0, 970.0, 0.024248185023351004, 21.81855950777397, 0.013805363152943003], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-1", 5, 0, 0.0, 173.8, 96, 293, 102.0, 293.0, 293.0, 293.0, 0.024335400219992018, 0.04306225117053275, 0.013474777270249488], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/44af18a4-64af-4876-9af9-4ae46133cfef", 3, 0, 0.0, 335.3333333333333, 189, 451, 366.0, 451.0, 451.0, 451.0, 0.01874507941665313, 0.025841605250496745, 0.012020770329038628], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 17, 0, 0.0, 138.0, 94, 358, 100.0, 316.4, 358.0, 358.0, 0.09056137397585741, 0.06730195858947997, 0.0454575646714753], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 17, 0, 0.0, 120.58823529411767, 92, 306, 96.0, 305.2, 306.0, 306.0, 0.09056233885230881, 0.02423250082571544, 0.051648833876707365], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 17, 0, 0.0, 152.8235294117647, 93, 291, 99.0, 290.2, 291.0, 291.0, 0.09056233885230881, 0.024409380393786356, 0.0532407499893456], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 17, 0, 0.0, 177.2941176470588, 95, 306, 99.0, 303.6, 306.0, 306.0, 0.09056185641151308, 0.02440925036091563, 0.053328905679826545], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/a8b2218e-4a03-45f1-86c5-bdfac850bcf4", 1, 0, 0.0, 278.0, 278, 278, 278.0, 278.0, 278.0, 278.0, 3.5971223021582737, 1.1486904226618704, 2.146329811151079], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 5, 0, 0.0, 100.0, 97, 102, 101.0, 102.0, 102.0, 102.0, 0.024334689586699633, 0.018084666772928144, 0.013664498547219033], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 17, 0, 0.0, 499.9999999999999, 94, 938, 648.0, 920.4, 938.0, 938.0, 0.08636236632883741, 41.15101765507125, 0.046842455358276816], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 182.4375, 92, 904, 99.0, 470.00000000000045, 904.0, 904.0, 0.1287021991988288, 7.270425252678614, 0.07497154474814588], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 17, 0, 0.0, 418.4705882352942, 94, 743, 499.0, 729.4, 743.0, 743.0, 0.08644888328383711, 13.467999054783165, 0.046973804399231114], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 157.5, 94, 461, 98.0, 354.60000000000014, 461.0, 461.0, 0.12850683094123222, 2.3940515141718937, 0.07498323387440063], "isController": false}, {"data": ["deleteBooks", 16, 4, 25.0, 474.375, 98, 1158, 436.5, 1120.9, 1158.0, 1158.0, 0.09040365230755322, 0.018915021979387967, 0.06071788268996067], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/01e9e189-bde4-4655-8910-0f20a40b1769", 3, 0, 0.0, 285.6666666666667, 199, 449, 209.0, 449.0, 449.0, 449.0, 0.029137812138812537, 0.029223176822812964, 0.018685380831204655], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 17, 0, 0.0, 330.5882352941177, 195, 649, 211.0, 600.1999999999999, 649.0, 649.0, 0.09051363827555546, 0.14027846088213528, 0.20356729389512132], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/e6ba277d-1e76-45d4-a041-53f44f722e78", 3, 0, 0.0, 295.6666666666667, 197, 488, 202.0, 488.0, 488.0, 488.0, 0.03831075127383248, 0.03193809700920735, 0.0245677669301595], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/cd886841-af66-4de6-9a0d-456831becdd3", 3, 0, 0.0, 735.0, 208, 1579, 418.0, 1579.0, 1579.0, 1579.0, 0.01946737268338265, 0.0268373448288169, 0.01248395969604942], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 22, 0, 0.0, 507.4545454545455, 99, 1818, 420.0, 1044.5, 1703.9999999999984, 1818.0, 0.10200344029785005, 0.06265641010483172, 0.04612069615029743], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 17, 0, 0.0, 110.4705882352941, 94, 297, 99.0, 142.59999999999985, 297.0, 297.0, 0.08644756446699992, 0.0642447232025263, 0.04339262513284956], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 17, 0, 0.0, 165.41176470588235, 94, 305, 99.0, 297.8, 305.0, 305.0, 0.08636543756794927, 0.09178312241538727, 0.045415281221105684], "isController": false}, {"data": ["login", 22, 0, 0.0, 2433.0909090909095, 1191, 4938, 2185.0, 4219.7, 4832.0999999999985, 4938.0, 0.10264114323571538, 28.049339517365016, 0.19354562165541503], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 102.0625, 95, 106, 103.5, 106.0, 106.0, 106.0, 0.12248522521970788, 0.0991604020577518, 0.043539669902318036], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1ae037f3-8337-4631-91a2-6a52fba99cd1", 1, 0, 0.0, 424.0, 424, 424, 424.0, 424.0, 424.0, 424.0, 2.3584905660377355, 0.4260944870283019, 1.626068691037736], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 17, 0, 0.0, 625.9999999999999, 194, 1036, 765.0, 1020.0, 1036.0, 1036.0, 0.08631807703634499, 54.733415980776456, 0.18243916638317104], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/73a8cd56-b087-48d9-ac8f-ecdf2fe80c77", 3, 0, 0.0, 597.6666666666666, 207, 1095, 491.0, 1095.0, 1095.0, 1095.0, 0.08034925141280767, 0.03635594383587326, 0.051526049896885126], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/57e34286-b1a6-4003-96d4-ba31fe77f81c", 3, 0, 0.0, 293.6666666666667, 196, 487, 198.0, 487.0, 487.0, 487.0, 0.024082844986754438, 0.024012289776832306, 0.015443751505177813], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 8, 61.53846153846154, 437.8461538461538, 96, 1071, 100.0, 1038.2, 1071.0, 1071.0, 0.058608190720069245, 26.97725509102303, 0.07472632369979983], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 20, 0, 0.0, 316.3, 190, 963, 210.5, 404.8, 935.0999999999996, 963.0, 0.1295110311020741, 7.937691888805067, 0.28961651378968706], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=bd071b14-5d33-46e5-8080-2c41e1ecaa70", 1, 0, 0.0, 451.0, 451, 451, 451.0, 451.0, 451.0, 451.0, 2.2172949002217295, 0.4005855044345898, 1.5287208980044344], "isController": false}, {"data": ["register", 23, 6, 26.08695652173913, 792.1739130434783, 167, 1896, 784.0, 1247.0000000000005, 1792.9999999999986, 1896.0, 0.09265749760299083, 0.029191518011811815, 0.041804456926349376], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 345.5625, 189, 1184, 205.5, 785.7000000000004, 1184.0, 1184.0, 0.12838103491161768, 9.785802073052821, 0.28667898823708765], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 127.33333333333333, 98, 299, 102.0, 290.6, 299.0, 299.0, 0.10050520616967959, 0.07802894424306178, 0.03572646000562829], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 20, 0, 0.0, 341.75, 193, 1171, 203.0, 1034.7000000000016, 1167.6499999999999, 1171.0, 0.08963505089030015, 10.848493444876684, 0.1992979334639017], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 8, 0, 0.0, 145.25, 97, 283, 100.5, 283.0, 283.0, 283.0, 0.04258694390767151, 0.03164908624388478, 0.021376649578655423], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=b7f0d5a4-9109-4d1e-a401-1fb443a581f3", 1, 0, 0.0, 447.0, 447, 447, 447.0, 447.0, 447.0, 447.0, 2.237136465324385, 0.4041701621923937, 1.5424007270693512], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 8, 0, 0.0, 169.875, 93, 299, 98.0, 299.0, 299.0, 299.0, 0.04254436579645712, 0.019371397024021613, 0.0238169508718936], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/f7aae671-5be1-446b-a20e-d53f4df67cfe", 1, 0, 0.0, 232.0, 232, 232, 232.0, 232.0, 232.0, 232.0, 4.310344827586206, 1.3764480064655171, 2.571895204741379], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 8, 0, 0.0, 239.25, 95, 862, 99.0, 862.0, 862.0, 862.0, 0.04241556651291024, 4.780703443945177, 0.024480077938603465], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 8, 0, 0.0, 207.0, 93, 607, 98.5, 607.0, 607.0, 607.0, 0.04247344082653316, 1.5710921613937658, 0.024554957977839482], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, 100.0, 99.75, 98, 103, 99.0, 103.0, 103.0, 103.0, 0.02497034771209189, 0.0073643017666521005, 0.015435771583744304], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=71a03884-fe08-4b7d-b47e-567b86a7f9e3", 1, 0, 0.0, 782.0, 782, 782, 782.0, 782.0, 782.0, 782.0, 1.278772378516624, 0.23102821291560102, 0.8816536125319693], "isController": false}, {"data": ["https://demoqa.com/books", 59, 0, 0.0, 909.1016949152541, 733, 1507, 790.0, 1251.0, 1376.0, 1507.0, 0.2548199847971806, 304.8532915777676, 0.5031699309178702], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1ae037f3-8337-4631-91a2-6a52fba99cd1", 3, 0, 0.0, 335.0, 203, 451, 351.0, 451.0, 451.0, 451.0, 0.01953621036591322, 0.026932243131394036, 0.01252810365262013], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, 26.08695652173913, 792.1739130434783, 167, 1896, 784.0, 1247.0000000000005, 1792.9999999999986, 1896.0, 0.09687065661458114, 0.03051886345449185, 0.04370531577728173], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 7, 0, 0.0, 96.57142857142857, 93, 100, 96.0, 100.0, 100.0, 100.0, 0.03703017959637104, 0.009980790594334382, 0.021805857711534902], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 7, 0, 0.0, 127.28571428571428, 94, 304, 98.0, 304.0, 304.0, 304.0, 0.03702861253788821, 0.00998036822310268, 0.021768774167781932], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 145.66666666666669, 94, 825, 97.0, 390.60000000000025, 825.0, 825.0, 0.09746652025029402, 5.87122200477261, 0.05674125156758653], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=44af18a4-64af-4876-9af9-4ae46133cfef", 1, 0, 0.0, 465.0, 465, 465, 465.0, 465.0, 465.0, 465.0, 2.150537634408602, 0.3885248655913978, 1.4826948924731183], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/d4bcc3f3-b0ca-4458-9105-4765e9e85190", 3, 0, 0.0, 1216.6666666666667, 209, 2902, 539.0, 2902.0, 2902.0, 2902.0, 0.033783022904889534, 0.02816351616517646, 0.02166424320398189], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 146.6, 92, 663, 97.0, 438.0000000000001, 663.0, 663.0, 0.09734823410303338, 1.9327300379333616, 0.05676745656646288], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 7, 0, 0.0, 125.42857142857143, 93, 293, 99.0, 293.0, 293.0, 293.0, 0.03702861253788821, 0.009908046714239617, 0.021117880588014365], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 116.46666666666667, 95, 355, 100.0, 205.60000000000008, 355.0, 355.0, 0.09746778689643072, 0.07243455647283573, 0.04892426021949746], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 7, 0, 0.0, 126.14285714285714, 95, 299, 96.0, 299.0, 299.0, 299.0, 0.03702841666490341, 0.027518188556632316, 0.018586529458750344], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 123.46666666666667, 93, 292, 98.0, 291.4, 292.0, 292.0, 0.09734507531263993, 0.03579459540141864, 0.05497208224360929], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=1fa36c4b-5d19-40e4-98ec-f2384efaa0d0", 1, 0, 0.0, 1105.0, 1105, 1105, 1105.0, 1105.0, 1105.0, 1105.0, 0.9049773755656109, 0.1634968891402715, 0.6239394796380091], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 7, 0, 0.0, 107.14285714285714, 98, 144, 102.0, 144.0, 144.0, 144.0, 0.03836730666988221, 0.03019926677336432, 0.013638378542809693], "isController": false}, {"data": ["deleteAccount", 16, 4, 25.0, 470.8125, 96, 1920, 451.0, 968.700000000001, 1920.0, 1920.0, 0.09416085027247796, 0.019057457245088925, 0.06406891838608303], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 22, 0, 0.0, 1176.1363636363635, 813, 2912, 956.0, 1974.3999999999996, 2794.8499999999985, 2912.0, 0.1023446222553033, 0.05297133769073316, 0.04707452840063268], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/1c009d94-a1a4-44c8-8b8c-4008d4f79909", 1, 0, 0.0, 205.0, 205, 205, 205.0, 205.0, 205.0, 205.0, 4.878048780487805, 1.557736280487805, 2.9106326219512195], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574", 7, 0, 0.0, 255.28571428571428, 193, 603, 197.0, 603.0, 603.0, 603.0, 0.03700844850010045, 0.057355866962558025, 0.08323286806223765], "isController": false}, {"data": ["addBook", 61, 8, 13.114754098360656, 931.4754098360656, 494, 1895, 810.0, 1511.0, 1691.0, 1895.0, 0.2994879247450671, 89.24686458236162, 1.0901314432863154], "isController": true}, {"data": ["https://demoqa.com/books-0", 59, 0, 0.0, 170.54237288135596, 97, 571, 101.0, 392.0, 412.0, 571.0, 0.2555772146415421, 0.18993580111544292, 0.12354562621832359], "isController": false}, {"data": ["https://demoqa.com/books-3", 59, 0, 0.0, 551.0169491525423, 452, 785, 488.0, 696.0, 756.0, 785.0, 0.2556702460501114, 75.17554138987113, 0.12858415694903064], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=01e9e189-bde4-4655-8910-0f20a40b1769", 1, 0, 0.0, 880.0, 880, 880, 880.0, 880.0, 880.0, 880.0, 1.1363636363636362, 0.20530007102272727, 0.7834694602272727], "isController": false}, {"data": ["https://demoqa.com/books-1", 59, 0, 0.0, 139.52542372881362, 92, 393, 99.0, 291.0, 298.0, 393.0, 0.2561164070774947, 0.45320598596134815, 0.12455661203573475], "isController": false}, {"data": ["https://demoqa.com/books-2", 59, 0, 0.0, 734.2881355932202, 633, 1079, 684.0, 867.0, 950.0, 1079.0, 0.25547318830539006, 229.8752239111538, 0.128235565223604], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 20, 0, 0.0, 122.19999999999999, 97, 301, 102.0, 274.8000000000004, 300.6, 301.0, 0.08917663215531002, 0.066621214451965, 0.03169950596145786], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=e6ba277d-1e76-45d4-a041-53f44f722e78", 1, 0, 0.0, 429.0, 429, 429, 429.0, 429.0, 429.0, 429.0, 2.331002331002331, 0.4211283508158508, 1.6071168414918415], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 181, 8, 4.419889502762431, 161.71270718232043, 93, 1316, 104.0, 277.8, 323.9, 1122.4800000000016, 0.7310768236529606, 1.5655253794228128, 0.35115306794773404], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 8, 0, 0.0, 103.125, 98, 109, 102.5, 109.0, 109.0, 109.0, 0.04273664079319205, 0.03309585561425908, 0.015191540281954987], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 20, 0, 0.0, 114.49999999999997, 95, 338, 102.0, 129.40000000000006, 327.6999999999998, 338.0, 0.1307420263706667, 0.1061002186660391, 0.04647470468644793], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=57e34286-b1a6-4003-96d4-ba31fe77f81c", 1, 0, 0.0, 1158.0, 1158, 1158, 1158.0, 1158.0, 1158.0, 1158.0, 0.8635578583765112, 0.15601387089810018, 0.5953826640759932], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846", 8, 0, 0.0, 413.625, 198, 965, 300.0, 965.0, 965.0, 965.0, 0.04239219135835179, 6.396962011628708, 0.09398522698368961], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 290.33333333333337, 193, 923, 200.0, 758.0000000000001, 923.0, 923.0, 0.09728257344834296, 7.899636305045723, 0.21713141051624618], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/b3bc1219-6d4b-4d90-af0f-0d69b736e080", 1, 0, 0.0, 313.0, 313, 313, 313.0, 313.0, 313.0, 313.0, 3.1948881789137378, 1.0202426118210863, 1.9063248801916932], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 17, 0, 0.0, 102.6470588235294, 97, 107, 102.0, 107.0, 107.0, 107.0, 0.08798215514876748, 0.07294614230596053, 0.03127490671303844], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/71a03884-fe08-4b7d-b47e-567b86a7f9e3", 3, 0, 0.0, 1195.0, 222, 1920, 1443.0, 1920.0, 1920.0, 1920.0, 0.024966918832546876, 0.0250400641025641, 0.016010686881548615], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 17, 0, 0.0, 114.05882352941177, 95, 302, 101.0, 161.19999999999987, 302.0, 302.0, 0.08224400344457237, 0.06385154564300297, 0.02923517309943784], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=cd886841-af66-4de6-9a0d-456831becdd3", 1, 0, 0.0, 444.0, 444, 444, 444.0, 444.0, 444.0, 444.0, 2.2522522522522523, 0.4069010416666667, 1.5528223536036037], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 20, 0, 0.0, 116.89999999999999, 93, 290, 98.0, 262.4000000000004, 289.5, 290.0, 0.08967604528640287, 0.06664401412397714, 0.04501317116915144], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 20, 0, 0.0, 126.4, 91, 308, 97.0, 288.9, 307.05, 308.0, 0.08967483903366394, 0.037463765760352964, 0.050389553105439674], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 20, 0, 0.0, 191.75, 93, 880, 98.5, 770.9000000000011, 877.1999999999999, 880.0, 0.08967323074715737, 8.090565829679148, 0.05194742234298217], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/bd071b14-5d33-46e5-8080-2c41e1ecaa70", 3, 0, 0.0, 1118.0, 202, 2694, 458.0, 2694.0, 2694.0, 2694.0, 0.047630388187663734, 0.030621750218305946, 0.030544226800031753], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 20, 0, 0.0, 195.34999999999997, 92, 707, 100.0, 460.0000000000004, 695.5499999999998, 707.0, 0.08967684947292433, 2.6585507716692898, 0.052037093707823855], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 6, 20.0, 0.437636761487965], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 4, 13.333333333333334, 0.29175784099197666], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 4, 13.333333333333334, 0.29175784099197666], "isController": false}, {"data": ["401/Unauthorized", 16, 53.333333333333336, 1.1670313639679066], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1371, 30, "401/Unauthorized", 16, "406/Not Acceptable", 6, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 4, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 17, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 13, 8, "Test failed: code expected to contain /200/", 4, "Test failed: code expected to contain /204/", 4, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 4, 4, "401/Unauthorized", 4, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 23, 6, "406/Not Acceptable", 6, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 181, 8, "401/Unauthorized", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
