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

    var data = {"OkPercent": 97.68483943241225, "KoPercent": 2.315160567587752};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.7538809831824063, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "see books"], "isController": true}, {"data": [0.8125, 500, 1500, "https://demoqa.com/books?book=9781449331818"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/ec3a0fd2-7dcb-4c9e-9a5f-f2eaf37e9e9f"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=4148ec17-0177-409b-bf6b-78925147ba26"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=fbc28b2e-97e8-43bd-9844-b1b96b6cdab4"], "isController": false}, {"data": [0.7142857142857143, 500, 1500, "https://demoqa.com/books?book=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593275846-3"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId="], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=ec3a0fd2-7dcb-4c9e-9a5f-f2eaf37e9e9f"], "isController": false}, {"data": [0.39285714285714285, 500, 1500, "https://demoqa.com/books"], "isController": false}, {"data": [0.5, 500, 1500, "deleteBook"], "isController": true}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Book"], "isController": false}, {"data": [0.21428571428571427, 500, 1500, "https://demoqa.com/Account/v1/User"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/2e179289-c32d-4a5e-9444-afd68539fe0a"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/fbc28b2e-97e8-43bd-9844-b1b96b6cdab4"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-3"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-1"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781593277574-2"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-0"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=21e24942-98ae-4de7-be0b-6614eba92c77"], "isController": false}, {"data": [0.9705882352941176, 500, 1500, "https://demoqa.com/books?book=9781449337711-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781593277574-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491904244-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574"], "isController": false}, {"data": [0.7272727272727273, 500, 1500, "deleteAccount"], "isController": true}, {"data": [0.325, 500, 1500, "https://demoqa.com/Account/v1/GenerateToken"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/21e24942-98ae-4de7-be0b-6614eba92c77"], "isController": false}, {"data": [0.8076923076923077, 500, 1500, "goToProfile"], "isController": true}, {"data": [0.8235294117647058, 500, 1500, "https://demoqa.com/books?book=9781593277574"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-3"], "isController": false}, {"data": [0.6666666666666666, 500, 1500, "https://demoqa.com/Account/v1/User/7fd4240a-3bda-448d-88cf-1cd4b40c084a"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/Account/v1/User/6f5b867b-b503-406c-8c5c-34ef89579ef2"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/-2"], "isController": false}, {"data": [0.265625, 500, 1500, "addBook"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=49d77306-5c79-4b6c-a038-ce94b816e824"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-2"], "isController": false}, {"data": [0.9107142857142857, 500, 1500, "https://demoqa.com/books-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781491950296-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-3"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/-0"], "isController": false}, {"data": [0.6842105263157895, 500, 1500, "https://demoqa.com/books?book=9781449325862-2"], "isController": false}, {"data": [0.9910714285714286, 500, 1500, "https://demoqa.com/books-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-2"], "isController": false}, {"data": [0.6842105263157895, 500, 1500, "https://demoqa.com/books?book=9781449325862-3"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books-2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449331818-3"], "isController": false}, {"data": [0.5454545454545454, 500, 1500, "deleteBooks"], "isController": true}, {"data": [0.8831521739130435, 500, 1500, "https://demoqa.com/BookStore/v1/Books"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846"], "isController": false}, {"data": [0.875, 500, 1500, "https://demoqa.com/books?book=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/0bdf4b58-3c70-4de4-a46d-323678bb1a0f"], "isController": false}, {"data": [0.775, 500, 1500, "https://demoqa.com/Account/v1/Login"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449325862-0"], "isController": false}, {"data": [0.9473684210526315, 500, 1500, "https://demoqa.com/books?book=9781449325862-1"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7fd4240a-3bda-448d-88cf-1cd4b40c084a"], "isController": false}, {"data": [0.025, 500, 1500, "login"], "isController": true}, {"data": [0.8, 500, 1500, "https://demoqa.com/books?book=9781593275846"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=7e15b120-85c5-4d0c-bc40-ea379072669b"], "isController": false}, {"data": [0.8333333333333334, 500, 1500, "https://demoqa.com/books?book=9781491904244"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=6f5b867b-b503-406c-8c5c-34ef89579ef2"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/49d77306-5c79-4b6c-a038-ce94b816e824"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/2f824c2a-f694-4977-8ac4-b15643582d98"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=2e179289-c32d-4a5e-9444-afd68539fe0a"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/7e15b120-85c5-4d0c-bc40-ea379072669b"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/books?book=9781449325862"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/131aa65b-0522-445e-a7c4-8615ffa6035e"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862"], "isController": false}, {"data": [0.5, 500, 1500, "https://demoqa.com/Account/v1/User/af1c53dc-b886-43ad-975c-7174dd3d6943"], "isController": false}, {"data": [0.7941176470588235, 500, 1500, "https://demoqa.com/books?book=9781449337711"], "isController": false}, {"data": [0.35, 500, 1500, "https://demoqa.com/Account/v1/User/"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/Account/v1/User/4148ec17-0177-409b-bf6b-78925147ba26"], "isController": false}, {"data": [0.0, 500, 1500, "https://demoqa.com/BookStore/v1/Books?UserId=af1c53dc-b886-43ad-975c-7174dd3d6943"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-0"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-1"], "isController": false}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-2"], "isController": false}, {"data": [0.21428571428571427, 500, 1500, "register"], "isController": true}, {"data": [1.0, 500, 1500, "https://demoqa.com/books?book=9781449365035-3"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 1339, 31, 2.315160567587752, 406.0276325616126, 1, 8623, 137.0, 1009.0, 1258.0, 2342.199999999985, 5.358357677378046, 712.0393676342591, 3.9368728490535836], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["see books", 56, 1, 1.7857142857142858, 1901.4821428571431, 1519, 2821, 1833.0, 2200.2, 2388.1, 2821.0, 0.24657220602869045, 296.7165021957585, 1.2098824819253766], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449331818", 16, 0, 0.0, 361.87499999999994, 257, 546, 268.0, 533.4, 546.0, 546.0, 0.08359412960224868, 0.12955457390504752, 0.18800515671286983], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491904244", 15, 0, 0.0, 131.86666666666665, 128, 137, 132.0, 135.2, 137.0, 137.0, 0.10428543619121777, 0.08096379079298645, 0.03707021364609694], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/ec3a0fd2-7dcb-4c9e-9a5f-f2eaf37e9e9f", 3, 0, 0.0, 430.3333333333333, 249, 546, 496.0, 546.0, 546.0, 546.0, 0.041704316396747064, 0.02681185705845555, 0.02674397893932022], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=4148ec17-0177-409b-bf6b-78925147ba26", 1, 0, 0.0, 866.0, 866, 866, 866.0, 866.0, 866.0, 866.0, 1.1547344110854503, 0.2086190098152425, 0.7961352482678984], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=fbc28b2e-97e8-43bd-9844-b1b96b6cdab4", 1, 0, 0.0, 554.0, 554, 554, 554.0, 554.0, 554.0, 554.0, 1.8050541516245489, 0.3261084160649819, 1.2445002256317688], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035", 14, 0, 0.0, 425.2857142857143, 254, 766, 509.5, 643.5, 766.0, 766.0, 0.07553603608464353, 0.11706610279914967, 0.169882315530209], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-0", 10, 0, 0.0, 153.20000000000002, 126, 381, 128.0, 356.1000000000001, 381.0, 381.0, 0.047635379749247364, 0.0354009023331809, 0.02391072772569643], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-1", 10, 0, 0.0, 151.5, 125, 376, 126.0, 351.30000000000007, 376.0, 376.0, 0.04763674126580349, 0.012746549909013824, 0.02716782900315355], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-2", 10, 0, 0.0, 230.4, 125, 392, 130.5, 391.4, 392.0, 392.0, 0.04763674126580349, 0.012839590419298597, 0.028005193595716505], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593275846-3", 10, 0, 0.0, 179.3, 126, 382, 129.5, 381.8, 382.0, 382.0, 0.047636514340972644, 0.012839529255965283, 0.028051580222271975], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, 100.0, 131.0, 131, 131, 131.0, 131.0, 131.0, 131.0, 7.633587786259541, 2.2513120229007635, 4.71880963740458], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=ec3a0fd2-7dcb-4c9e-9a5f-f2eaf37e9e9f", 1, 0, 0.0, 572.0, 572, 572, 572.0, 572.0, 572.0, 572.0, 1.7482517482517483, 0.3158462631118881, 1.2053376311188813], "isController": false}, {"data": ["https://demoqa.com/books", 56, 0, 0.0, 1219.0892857142858, 999, 1875, 1043.5, 1648.5, 1820.75, 1875.0, 0.2568230076725873, 307.24960330017564, 0.5071251186659879], "isController": false}, {"data": ["deleteBook", 11, 1, 9.090909090909092, 660.2727272727273, 130, 1384, 678.0, 1262.2000000000005, 1384.0, 1384.0, 0.07981540872745214, 0.01524882453670783, 0.0539023272540597], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Book", 11, 1, 9.090909090909092, 660.2727272727273, 130, 1384, 678.0, 1262.2000000000005, 1384.0, 1384.0, 0.07929756772733171, 0.015149890425179141, 0.05355260988119783], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 8, 38.095238095238095, 1239.3809523809523, 225, 6127, 871.0, 2736.4, 5792.799999999996, 6127.0, 0.08879042078203221, 0.027598361816736573, 0.040059740626268436], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2e179289-c32d-4a5e-9444-afd68539fe0a", 3, 0, 0.0, 1066.3333333333333, 224, 2528, 447.0, 2528.0, 2528.0, 2528.0, 0.021343198634035287, 0.02522693822922595, 0.013686881936539556], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/fbc28b2e-97e8-43bd-9844-b1b96b6cdab4", 3, 0, 0.0, 652.0, 224, 1285, 447.0, 1285.0, 1285.0, 1285.0, 0.020375590043128333, 0.024083257632356435, 0.013066377729480081], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-3", 17, 0, 0.0, 189.94117647058823, 124, 393, 128.0, 391.4, 393.0, 393.0, 0.08381609762110193, 0.022591057561937633, 0.04935654967336374], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-1", 17, 0, 0.0, 182.9411764705882, 126, 536, 129.0, 419.1999999999999, 536.0, 536.0, 0.09958992384299942, 0.035446873169302874, 0.05630537858816638], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-2", 17, 0, 0.0, 194.94117647058823, 125, 515, 128.0, 410.9999999999999, 515.0, 515.0, 0.0839228502174589, 0.022619830722674473, 0.04933745686612331], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-0", 17, 0, 0.0, 155.70588235294116, 127, 547, 130.0, 228.5999999999997, 547.0, 547.0, 0.09958817361147725, 0.07401035167806072, 0.04998859495732354], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-3", 17, 0, 0.0, 232.05882352941177, 125, 878, 129.0, 484.39999999999964, 878.0, 878.0, 0.09958759021464055, 1.747737036771253, 0.058140434245829035], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=21e24942-98ae-4de7-be0b-6614eba92c77", 1, 0, 0.0, 458.0, 458, 458, 458.0, 458.0, 458.0, 458.0, 2.1834061135371177, 0.39446301855895194, 1.5053561681222707], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711-2", 17, 0, 0.0, 189.8235294117647, 127, 922, 128.0, 486.7999999999996, 922.0, 922.0, 0.09958992384299942, 5.296510004759813, 0.058044540861159934], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-2", 15, 0, 0.0, 180.73333333333338, 126, 383, 129.0, 380.6, 383.0, 383.0, 0.10139451252898193, 0.027328989705077158, 0.059608883342233514], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-3", 15, 0, 0.0, 181.06666666666666, 125, 387, 129.0, 383.4, 387.0, 387.0, 0.10139793959386745, 0.02732991340615959, 0.059709919506935626], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-1", 17, 0, 0.0, 157.64705882352942, 124, 379, 128.0, 375.0, 379.0, 379.0, 0.08392367881914446, 0.022456140621528894, 0.04786272307654333], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-0", 15, 0, 0.0, 163.73333333333335, 126, 397, 129.0, 386.8, 397.0, 397.0, 0.10139451252898193, 0.07535275784624536, 0.05089529242177413], "isController": false}, {"data": ["https://demoqa.com/books?book=9781593277574-0", 17, 0, 0.0, 149.11764705882354, 127, 380, 130.0, 239.19999999999987, 380.0, 380.0, 0.08392160734560893, 0.06236752264649257, 0.042124713062151355], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244-1", 15, 0, 0.0, 164.13333333333333, 126, 382, 128.0, 380.8, 382.0, 382.0, 0.10139793959386745, 0.027131870555390316, 0.05782851242462753], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593277574", 17, 0, 0.0, 182.5294117647059, 128, 459, 134.0, 402.99999999999994, 459.0, 459.0, 0.08662552803354956, 0.06818376522953216, 0.030792668168175816], "isController": false}, {"data": ["deleteAccount", 11, 1, 9.090909090909092, 567.1818181818182, 128, 1553, 490.0, 1387.2000000000007, 1553.0, 1553.0, 0.07962302118696209, 0.015014142134331275, 0.05418946026449319], "isController": true}, {"data": ["https://demoqa.com/Account/v1/GenerateToken", 20, 0, 0.0, 1813.3999999999999, 870, 8623, 1264.5, 3528.6000000000026, 8374.499999999996, 8623.0, 0.08662358586996068, 0.04483447315535074, 0.03984346576635887], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/21e24942-98ae-4de7-be0b-6614eba92c77", 3, 0, 0.0, 438.3333333333333, 234, 599, 482.0, 599.0, 599.0, 599.0, 0.03988725203424985, 0.025643659755092273, 0.025578739097484444], "isController": false}, {"data": ["goToProfile", 13, 2, 15.384615384615385, 240.0769230769231, 126, 546, 226.0, 431.9999999999999, 546.0, 546.0, 0.07766990291262135, 0.1820796769977595, 0.05020070948469007], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593277574", 17, 0, 0.0, 377.64705882352933, 257, 774, 262.0, 677.1999999999999, 774.0, 774.0, 0.08376158496627364, 0.12981409701316043, 0.18838176775129709], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-0", 16, 0, 0.0, 150.9375, 127, 417, 129.5, 253.90000000000015, 417.0, 417.0, 0.08365050817683717, 0.06216605148688779, 0.04198863398720147], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-1", 16, 0, 0.0, 159.87499999999997, 126, 382, 128.5, 379.2, 382.0, 382.0, 0.08365225756530104, 0.02238351423134032, 0.04770792814271075], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-3", 7, 0, 0.0, 817.0000000000001, 624, 910, 882.0, 910.0, 910.0, 910.0, 0.05719655186501614, 16.817685352575886, 0.03261990848551701], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7fd4240a-3bda-448d-88cf-1cd4b40c084a", 3, 0, 0.0, 679.0, 221, 1553, 263.0, 1553.0, 1553.0, 1553.0, 0.031859647632297185, 0.02656007733929463, 0.02043082872253433], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/6f5b867b-b503-406c-8c5c-34ef89579ef2", 3, 0, 0.0, 404.33333333333337, 228, 724, 261.0, 724.0, 724.0, 724.0, 0.020455893683901893, 0.024178173817137945, 0.013117874530366773], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-2", 7, 0, 0.0, 990.1428571428572, 879, 1147, 887.0, 1147.0, 1147.0, 1147.0, 0.05719608451947118, 51.46513739061249, 0.032563786401222365], "isController": false}, {"data": ["addBook", 64, 16, 25.0, 1269.7656249999998, 647, 4760, 1026.5, 2345.0, 3574.75, 4760.0, 0.2879108915790563, 60.27358019021238, 1.0529246081150385], "isController": true}, {"data": ["https://demoqa.com/Account/v1/User/-1", 7, 0, 0.0, 311.28571428571433, 129, 400, 377.0, 400.0, 400.0, 400.0, 0.057432127532141476, 0.10162794442210973, 0.03180079717844162], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=49d77306-5c79-4b6c-a038-ce94b816e824", 1, 0, 0.0, 591.0, 591, 591, 591.0, 591.0, 591.0, 591.0, 1.6920473773265652, 0.30569215313028764, 1.1665873519458545], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-0", 12, 0, 0.0, 138.08333333333334, 127, 188, 130.5, 182.3, 188.0, 188.0, 0.06395293064304672, 0.04752751974546734, 0.03210137338918556], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-1", 12, 0, 0.0, 170.66666666666666, 127, 381, 129.0, 380.4, 381.0, 381.0, 0.06386715631486509, 0.017089453935813508, 0.036424237585821494], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-2", 12, 0, 0.0, 128.83333333333337, 127, 135, 128.0, 133.8, 135.0, 135.0, 0.06395293064304672, 0.017237313337383684, 0.03759732836632239], "isController": false}, {"data": ["https://demoqa.com/books-0", 56, 0, 0.0, 233.55357142857142, 126, 755, 132.0, 520.3000000000001, 599.05, 755.0, 0.2581823043692744, 0.1918718101806815, 0.1248049225222567], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296-3", 12, 0, 0.0, 169.58333333333334, 126, 378, 128.0, 377.7, 378.0, 378.0, 0.06386749623447888, 0.01721428609444938, 0.03760947288026441], "isController": false}, {"data": ["https://demoqa.com/books-3", 56, 0, 0.0, 731.0357142857143, 622, 1059, 637.5, 1014.4000000000001, 1022.75, 1059.0, 0.2577984016499098, 75.80128979762826, 0.1296544695797886], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/-0", 7, 0, 0.0, 163.57142857142858, 125, 381, 128.0, 381.0, 381.0, 381.0, 0.05754969827515333, 0.04276886756581219, 0.03231550440255192], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-2", 19, 0, 0.0, 829.1052631578948, 127, 2696, 894.0, 2491.0, 2696.0, 2696.0, 0.08844572923503755, 41.897409282030154, 0.04799599143007434], "isController": false}, {"data": ["https://demoqa.com/books-1", 56, 0, 0.0, 208.2321428571428, 126, 545, 132.5, 388.5, 412.54999999999984, 545.0, 0.2586927699990299, 0.45776494066234585, 0.12580956978468447], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-2", 16, 0, 0.0, 177.5, 126, 399, 128.5, 387.8, 399.0, 399.0, 0.08365182021132542, 0.0225467796663338, 0.04917812086642372], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-3", 19, 0, 0.0, 644.3157894736843, 126, 2451, 626.0, 1012.0, 2451.0, 2451.0, 0.0885508421651147, 13.714930662360299, 0.04813950748254616], "isController": false}, {"data": ["https://demoqa.com/books-2", 56, 0, 0.0, 978.8214285714287, 869, 1485, 891.5, 1172.9, 1256.95, 1485.0, 0.2574807349235834, 231.68161788709472, 0.12924325952218932], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449365035", 14, 0, 0.0, 151.14285714285714, 129, 383, 133.5, 262.5, 383.0, 383.0, 0.07589597913944802, 0.05669963285320091, 0.026978648834725664], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449331818-3", 16, 0, 0.0, 144.9375, 126, 389, 128.0, 211.90000000000018, 389.0, 389.0, 0.08365182021132542, 0.0225467796663338, 0.04925981209709885], "isController": false}, {"data": ["deleteBooks", 11, 1, 9.090909090909092, 639.5454545454546, 131, 1611, 554.0, 1462.0000000000005, 1611.0, 1611.0, 0.07916801612148691, 0.01512513944366476, 0.05406956214689266], "isController": true}, {"data": ["https://demoqa.com/BookStore/v1/Books", 184, 16, 8.695652173913043, 232.3097826086957, 126, 3473, 133.0, 389.5, 477.5, 2265.1500000000083, 0.7866744194000752, 1.565787552213377, 0.38095774270402233], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781593275846", 10, 0, 0.0, 134.9, 129, 149, 133.0, 148.4, 149.0, 149.0, 0.048462291490990864, 0.037529880031597414, 0.01722683017843816], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491950296", 12, 0, 0.0, 331.1666666666667, 256, 513, 264.5, 512.4, 513.0, 513.0, 0.06382367645650949, 0.09891423294578179, 0.1435409442181068], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449337711", 17, 0, 0.0, 134.7058823529412, 128, 164, 131.0, 156.0, 164.0, 164.0, 0.0986513776374736, 0.08005790509447319, 0.03506748189457069], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/0bdf4b58-3c70-4de4-a46d-323678bb1a0f", 1, 0, 0.0, 223.0, 223, 223, 223.0, 223.0, 223.0, 223.0, 4.484304932735426, 1.4319997197309418, 2.6756936659192823], "isController": false}, {"data": ["https://demoqa.com/Account/v1/Login", 20, 0, 0.0, 557.5, 162, 1481, 378.5, 1087.2, 1461.4999999999998, 1481.0, 0.08452549500243012, 0.0519204456606724, 0.03821807049426283], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-0", 19, 0, 0.0, 147.94736842105266, 128, 307, 130.0, 293.0, 307.0, 307.0, 0.08855208027479108, 0.06580872371983987, 0.04444899341918225], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 1, 5.2631578947368425, 193.68421052631575, 1, 410, 129.0, 406.0, 410.0, 410.0, 0.08860535176324649, 0.10127952394443046, 0.04395656122629807], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7fd4240a-3bda-448d-88cf-1cd4b40c084a", 1, 0, 0.0, 503.0, 503, 503, 503.0, 503.0, 503.0, 503.0, 1.9880715705765406, 0.3591730864811133, 1.3706821570576542], "isController": false}, {"data": ["login", 20, 0, 0.0, 3220.9499999999994, 1482, 9544, 2896.5, 5258.400000000001, 9330.649999999998, 9544.0, 0.08848578697046787, 37.169435592025216, 0.18486098053312686], "isController": true}, {"data": ["https://demoqa.com/books?book=9781593275846", 10, 0, 0.0, 386.20000000000005, 254, 774, 263.5, 748.1000000000001, 774.0, 774.0, 0.04760635259168984, 0.07378054840137868, 0.1070678027525993], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449331818", 16, 0, 0.0, 150.62499999999997, 128, 398, 132.5, 225.1000000000002, 398.0, 398.0, 0.07965985243012337, 0.06449025162555885, 0.028316588168520417], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=7e15b120-85c5-4d0c-bc40-ea379072669b", 1, 0, 0.0, 789.0, 789, 789, 789.0, 789.0, 789.0, 789.0, 1.2674271229404308, 0.2289785329531052, 0.8738315906210392], "isController": false}, {"data": ["https://demoqa.com/books?book=9781491904244", 15, 0, 0.0, 380.40000000000003, 255, 780, 262.0, 773.4, 780.0, 780.0, 0.10130343756331464, 0.15700054239548863, 0.22783380537921255], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=6f5b867b-b503-406c-8c5c-34ef89579ef2", 1, 0, 0.0, 486.0, 486, 486, 486.0, 486.0, 486.0, 486.0, 2.05761316872428, 0.37173675411522633, 1.418627829218107], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/49d77306-5c79-4b6c-a038-ce94b816e824", 3, 0, 0.0, 308.3333333333333, 226, 454, 245.0, 454.0, 454.0, 454.0, 0.017373477649021005, 0.023950741485548162, 0.011141194976748496], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/2f824c2a-f694-4977-8ac4-b15643582d98", 2, 0, 0.0, 248.5, 221, 276, 248.5, 276.0, 276.0, 276.0, 0.023462612327256518, 0.03340672731751953, 0.014583938228807394], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=2e179289-c32d-4a5e-9444-afd68539fe0a", 1, 0, 0.0, 474.0, 474, 474, 474.0, 474.0, 474.0, 474.0, 2.109704641350211, 0.3811478111814346, 1.4545424578059072], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781491950296", 12, 0, 0.0, 152.5833333333333, 127, 390, 130.5, 313.5000000000003, 390.0, 390.0, 0.06292738180140119, 0.05217319057557578, 0.022368717749716827], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/7e15b120-85c5-4d0c-bc40-ea379072669b", 3, 0, 0.0, 325.3333333333333, 238, 490, 248.0, 490.0, 490.0, 490.0, 0.026337968815844923, 0.026415130833860094, 0.016889908387765135], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 1, 5.2631578947368425, 1051.6842105263158, 259, 2990, 1024.0, 2621.0, 2990.0, 2990.0, 0.08839182701254233, 55.72890255731512, 0.1842389885299974], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/131aa65b-0522-445e-a7c4-8615ffa6035e", 1, 0, 0.0, 361.0, 361, 361, 361.0, 361.0, 361.0, 361.0, 2.770083102493075, 0.8845870844875346, 1.6528523199445984], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book?ISBN=9781449325862", 19, 0, 0.0, 139.15789473684208, 127, 238, 132.0, 152.0, 238.0, 238.0, 0.09020728684967667, 0.07003397758348921, 0.03206587149734601], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/af1c53dc-b886-43ad-975c-7174dd3d6943", 3, 0, 0.0, 938.3333333333334, 227, 2070, 518.0, 2070.0, 2070.0, 2070.0, 0.01641057059553961, 0.022623296377640052, 0.010523705752999032], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449337711", 17, 0, 0.0, 430.8823529411764, 257, 1055, 265.0, 952.5999999999999, 1055.0, 1055.0, 0.09951180678319305, 7.1481352145942845, 0.22230667819345096], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, 30.0, 849.6, 126, 1273, 1026.5, 1271.9, 1273.0, 1273.0, 0.0768249773366317, 64.34273410971375, 0.1364018469684864], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/4148ec17-0177-409b-bf6b-78925147ba26", 3, 0, 0.0, 352.3333333333333, 244, 500, 313.0, 500.0, 500.0, 500.0, 0.022473761883001597, 0.03098189504378638, 0.014411885061690477], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=af1c53dc-b886-43ad-975c-7174dd3d6943", 1, 0, 0.0, 1611.0, 1611, 1611, 1611.0, 1611.0, 1611.0, 1611.0, 0.6207324643078833, 0.11214404872749845, 0.4279659373060211], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-0", 14, 0, 0.0, 148.5, 126, 382, 128.5, 269.5, 382.0, 382.0, 0.07558823847009405, 0.05617446237865388, 0.03794175251330893], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-1", 14, 0, 0.0, 201.99999999999997, 126, 392, 129.0, 391.5, 392.0, 392.0, 0.07558905470487874, 0.02022597752845388, 0.04310938276137616], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449365035-2", 14, 0, 0.0, 218.35714285714286, 125, 383, 130.5, 382.5, 383.0, 383.0, 0.07558987095729172, 0.020373832406457532, 0.04443857648075158], "isController": false}, {"data": ["register", 21, 8, 38.095238095238095, 1239.3809523809523, 225, 6127, 871.0, 2736.4, 5792.799999999996, 6127.0, 0.08547808708181882, 0.026568802736926942, 0.03856530882011747], "isController": true}, {"data": ["https://demoqa.com/books?book=9781449365035-3", 14, 0, 0.0, 236.35714285714283, 126, 383, 130.0, 382.5, 383.0, 383.0, 0.0755886465852829, 0.02037350239993953, 0.04451167372160702], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["406/Not Acceptable", 8, 25.806451612903224, 0.5974607916355489], "isController": false}, {"data": ["Test failed: code expected to contain /200/", 2, 6.451612903225806, 0.14936519790888722], "isController": false}, {"data": ["Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, 3.225806451612903, 0.07468259895444361], "isController": false}, {"data": ["Test failed: code expected to contain /204/", 1, 3.225806451612903, 0.07468259895444361], "isController": false}, {"data": ["401/Unauthorized", 18, 58.064516129032256, 1.344286781179985], "isController": false}, {"data": ["Assertion failed", 1, 3.225806451612903, 0.07468259895444361], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 1339, 31, "401/Unauthorized", 18, "406/Not Acceptable", 8, "Test failed: code expected to contain /200/", 2, "Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, "Test failed: code expected to contain /204/", 1], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books?UserId=", 1, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Book", 11, 1, "401/Unauthorized", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User", 21, 8, "406/Not Acceptable", 8, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/BookStore/v1/Books", 184, 16, "401/Unauthorized", 16, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862-1", 19, 1, "Non HTTP response code: java.lang.NullPointerException/Non HTTP response message: null", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/books?book=9781449325862", 19, 1, "Assertion failed", 1, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["https://demoqa.com/Account/v1/User/", 10, 3, "Test failed: code expected to contain /200/", 2, "Test failed: code expected to contain /204/", 1, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
